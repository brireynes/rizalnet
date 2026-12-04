"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace, type Object3D } from "three";
import ForceGraph3D, { type ForceGraphMethods, type NodeObject, type LinkObject } from "react-force-graph-3d";
import { buildCharacterGraphElements } from "./characterGraphData";
import { type ClusterTarget3D } from "./characterGraphLayout";
import { getCharacterPortrait } from "./characterPortraits";
import CharacterDetails from "./CharacterDetails";

type Novel = "noli" | "fili" | "both";
type GraphNode = {
    id: string;
    label: string;
    color: string;
    aliases: string[];
    role: string;
    biosByNovel: Partial<Record<"noli" | "fili", string>>;
    important: boolean;
    portraitUrl?: string;
};
type GraphLink = {
    id: string;
    fromId: string;
    toId: string;
    label: string;
    color: string;
    relationshipType: string;
    source: string;
    target: string;
};
type Methods = ForceGraphMethods<NodeObject<GraphNode>, LinkObject<GraphNode, GraphLink>>;
type LabelMode = "key" | "all" | "focus";
type PortraitVisual = {
    sprite: Sprite;
    setPresentation: (label: boolean, focused: boolean) => void;
    dispose: () => void;
};
const portraitDiameter = (important: boolean) => important ? 24 : 19;
const portraitWidth = 448;
const portraitHeight = 368;
function resizePortrait(sprite: Sprite, important: boolean, focused: boolean) {
    const diameter = portraitDiameter(important) * (focused ? 1.18 : 1);
    sprite.scale.set(diameter * portraitWidth / 256, diameter * portraitHeight / 256, 1);
}
function shouldShowLabel(node: GraphNode, mode: LabelMode, activeId: string | null) {
    return node.id === activeId || mode === "all" || (mode === "key" && node.important);
}

const nodeValue = (node: GraphNode) => node.important ? 2 : 1;
const nodeName = (node: GraphNode) => node.label;
const linkName = (link: GraphLink) => link.label;
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const button = "rounded-md border border-[#c8b58e] bg-[#fff8e8] px-3 py-2 text-sm text-[#503a29] transition hover:border-[#31655e]";

function makeGraph(novel: Novel) {
    const elements = buildCharacterGraphElements(novel);
    const nodes: GraphNode[] = [];
    const links: GraphLink[] = [];
    for (const { data } of elements) {
        if (typeof data.source === "string" && typeof data.target === "string") {
            links.push({
                id: String(data.id), source: data.source, target: data.target,
                fromId: data.source, toId: data.target, label: String(data.label), color: String(data.color),
                relationshipType: String(data.relationshipType ?? "association")
            });
        } else if (data.source === undefined) {
            nodes.push({
                id: String(data.id), label: String(data.label), color: String(data.color),
                aliases: Array.isArray(data.aliases) ? data.aliases.filter((a: unknown): a is string => typeof a === "string") : [],
                role: String(data.role ?? ""), biosByNovel: data.biosByNovel ?? {},
                portraitUrl: getCharacterPortrait(String(data.characterId ?? data.id), novel),
                important: Object.values(data.categoriesByNovel ?? {}).some(c => c === "main" || c === "supporting")
            });
        }
    }
    return { nodes, links };
}


// Layout only: compute a branching network from real edges, then reserve
// sufficient projected space for the portrait billboards and their labels.
function buildNeuronLayout(nodes: GraphNode[], links: GraphLink[]): Record<string, ClusterTarget3D> {
    const ids = nodes.map(n => n.id).sort();
    const adjacent = new Map(ids.map(id => [id, new Set<string>()]));
    for (const link of links) {
        adjacent.get(link.fromId)?.add(link.toId);
        adjacent.get(link.toId)?.add(link.fromId);
    }
    const degree = (id: string) => adjacent.get(id)?.size ?? 0;
    const order = (a: string, b: string) => degree(b) - degree(a) || a.localeCompare(b);
    const seen = new Set<string>();
    const components: string[][] = [];
    for (const id of [...ids].sort(order)) {
        if (seen.has(id)) continue;
        const queue = [id];
        seen.add(id);
        for (let i = 0; i < queue.length; i++) {
            for (const other of [...(adjacent.get(queue[i]) ?? [])].sort(order)) {
                if (!adjacent.has(other) || seen.has(other)) continue;
                seen.add(other); queue.push(other);
            }
        }
        components.push(queue);
    }
    components.sort((a, b) => b.length - a.length || a[0].localeCompare(b[0]));
    const spacing = 78; // Reserve room for the bounded floating motion.
    const distanceByType: Record<string, number> = { family: 85, romantic: 90, mentor: 105, ally: 110, conflict: 125, association: 115 };
    const blocks = components.map(component => {
        const memberSet = new Set(component);
        const positions = new Map<string, ClusterTarget3D>();
        const children = new Map(component.map(id => [id, [] as string[]]));
        const depth = new Map<string, number>([[component[0], 0]]);
        const queue = [component[0]];
        for (let i = 0; i < queue.length; i++) {
            const id = queue[i];
            for (const other of [...(adjacent.get(id) ?? [])].sort(order)) {
                if (!memberSet.has(other) || depth.has(other)) continue;
                children.get(id)!.push(other);
                depth.set(other, depth.get(id)! + 1); queue.push(other);
            }
        }
        const mass = new Map<string, number>();
        for (const id of [...queue].reverse()) mass.set(id, Math.max(1, children.get(id)!.reduce((s, child) => s + mass.get(child)!, 0)));
        // A radial spanning tree is just a seed; every original edge is retained.
        function seed(id: string, start: number, end: number) {
            const d = depth.get(id)!;
            const theta = (start + end) / 2;
            const radius = d * 112;
            positions.set(id, { x: Math.cos(theta) * radius, y: Math.sin(theta) * radius, z: 0 });
            let cursor = start;
            const descendants = children.get(id)!;
            for (const child of descendants) {
                const span = (end - start) * mass.get(child)! / mass.get(id)!;
                seed(child, cursor, cursor + span); cursor += span;
            }
        }
        seed(component[0], -Math.PI / 2, Math.PI * 1.5);
        const edges = links.filter(l => memberSet.has(l.fromId) && memberSet.has(l.toId));
        const pairs = new Map<string, { a: string; b: string; distance: number }>();
        for (const link of edges) {
            const [a, b] = [link.fromId, link.toId].sort();
            const key = JSON.stringify([a, b]);
            const distance = distanceByType[link.relationshipType] ?? 115;
            const old = pairs.get(key);
            if (!old || distance < old.distance) pairs.set(key, { a, b, distance });
        }
        const list = component.map(id => positions.get(id)!);
        // Deterministic offline relaxation: no live force can collapse the graph.
        for (let step = 0; step < 260; step++) {
            const cooling = 1 - 0.75 * step / 260;
            for (const { a, b, distance } of pairs.values()) {
                const p = positions.get(a)!, q = positions.get(b)!;
                const dx = q.x - p.x, dy = q.y - p.y, length = Math.hypot(dx, dy) || 1;
                const f = Math.max(-7, Math.min(7, (length - distance) * 0.055)) * cooling;
                p.x += dx / length * f; p.y += dy / length * f; q.x -= dx / length * f; q.y -= dy / length * f;
            }
            for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
                const p = list[i], q = list[j];
                let dx = q.x - p.x, dy = q.y - p.y;
                if (Math.hypot(dx, dy) < 0.001) { dx = Math.cos(i + j * 2.4); dy = Math.sin(i + j * 2.4); }
                const length = Math.hypot(dx, dy);
                const f = (Math.min(5, 2100 / (length * length)) + Math.max(0, spacing - length) * 0.52) * cooling;
                p.x -= dx / length * f; p.y -= dy / length * f; q.x += dx / length * f; q.y += dy / length * f;
            }
        }
        // Hard final separation in the default viewing plane, including labels.
        for (let pass = 0; pass < 160; pass++) {
            let changed = false;
            for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
                const p = list[i], q = list[j]; let dx = q.x - p.x, dy = q.y - p.y;
                if (Math.hypot(dx, dy) < 0.001) { dx = 1; dy = 0; }
                const d = Math.hypot(dx, dy);
                if (d >= spacing) continue;
                const shift = (spacing - d + 0.02) / 2;
                p.x -= dx / d * shift; p.y -= dy / d * shift; q.x += dx / d * shift; q.y += dy / d * shift; changed = true;
            }
            if (!changed) break;
        }
        // Scale tiny residual collision errors out globally, preserving directions.
        let minGap = Infinity;
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) minGap = Math.min(minGap, Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y));
        const scale = Math.max(1, spacing / minGap);
        for (const p of list) { p.x *= scale; p.y *= scale; }
        const minX = Math.min(...list.map(p => p.x)), maxX = Math.max(...list.map(p => p.x));
        const minY = Math.min(...list.map(p => p.y)), maxY = Math.max(...list.map(p => p.y));
        for (const [id, p] of positions) { p.x -= minX; p.y -= minY; p.z = (depth.get(id)! % 3 - 1) * 22; }
        return { positions, width: maxX - minX + spacing, height: maxY - minY + spacing };
    });
    // Pack disconnected components into nearby rows, never on a distant sphere.
    const targets: Record<string, ClusterTarget3D> = {};
    const rowWidth = Math.max(300, ...blocks.map(b => b.width), Math.sqrt(blocks.reduce((s, b) => s + b.width * b.height, 0)) * 1.12);
    let x = 0, y = 0, rowHeight = 0;
    for (const block of blocks) {
        if (x > 0 && x + block.width > rowWidth) { x = 0; y += rowHeight + 24; rowHeight = 0; }
        for (const [id, p] of block.positions) targets[id] = { x: p.x + x + spacing / 2, y: -(p.y + y + spacing / 2), z: p.z };
        x += block.width + 24; rowHeight = Math.max(rowHeight, block.height);
    }
    const points = Object.values(targets);
    if (points.length) {
        const cx = (Math.min(...points.map(p => p.x)) + Math.max(...points.map(p => p.x))) / 2;
        const cy = (Math.min(...points.map(p => p.y)) + Math.max(...points.map(p => p.y))) / 2;
        const width = Math.max(...points.map(p => p.x)) - Math.min(...points.map(p => p.x));
        const height = Math.max(...points.map(p => p.y)) - Math.min(...points.map(p => p.y));
        for (const p of points) {
            p.x -= cx; p.y -= cy;
            // Use the available horizontal screen space on the usual desktop canvas.
            if (height > width) { const oldX = p.x; p.x = p.y; p.y = -oldX; }
        }
    }
    return targets;
}

// Smooth, deterministic motion about immutable layout anchors. Never integrate
// velocities or accumulate offsets: even hours of animation cannot cause drift.
function floatingOffset(id: string, seconds: number, amount = 1): ClusterTarget3D {
    let hash = 2166136261;
    for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
    const seed = (hash >>> 0) / 4294967296;
    const phase = seed * Math.PI * 2;
    const angle = seconds * 2 * Math.PI / (9 + seed * 5) + phase;
    return {
        x: 3 * amount * Math.sin(angle),
        y: 3 * amount * Math.cos(angle * 0.83 + phase),
        z: 4 * amount * Math.sin(angle * 0.69 - phase),
    };
}

// Cache decoded source images, not GPU textures: every sprite owns its texture.
// This cache survives mode/novel switches but retains at most 48 loaded images.
const portraitCacheLimit = 48;
const portraitImageCache = new Map<string, HTMLImageElement>();
const pendingPortraitImages = new Map<string, Promise<HTMLImageElement | undefined>>();

function rememberPortrait(url: string, image: HTMLImageElement) {
    portraitImageCache.delete(url);
    portraitImageCache.set(url, image);
    while (portraitImageCache.size > portraitCacheLimit) {
        const oldest = portraitImageCache.keys().next().value;
        if (oldest === undefined) break;
        portraitImageCache.delete(oldest);
    }
}

function loadPortrait(url: string): Promise<HTMLImageElement | undefined> {
    const cached = portraitImageCache.get(url);
    if (cached) {
        rememberPortrait(url, cached);
        return Promise.resolve(cached);
    }
    const pending = pendingPortraitImages.get(url);
    if (pending) return pending;
    const request = new Promise<HTMLImageElement | undefined>(resolve => {
        const image = new window.Image();
        const finish = (result: HTMLImageElement | undefined) => {
            image.onload = null;
            image.onerror = null;
            resolve(result);
        };
        image.onload = () => finish(image);
        image.onerror = () => finish(undefined);
        image.src = url;
    }).then(image => {
        pendingPortraitImages.delete(url);
        if (image) rememberPortrait(url, image);
        return image;
    });
    pendingPortraitImages.set(url, request);
    return request;
}

// One camera-facing texture combines the portrait and optional name.
// Anchor the sprite to the portrait center so the graph's edges remain attached.
function makePortraitSprite(node: GraphNode): PortraitVisual | undefined {
    if (!node.portraitUrl) return undefined;
    const bitmap = document.createElement("canvas");
    bitmap.width = portraitWidth;
    bitmap.height = portraitHeight;
    const ctx = bitmap.getContext("2d");
    if (!ctx) return undefined;
    const texture = new CanvasTexture(bitmap);
    texture.colorSpace = SRGBColorSpace;
    const cx = portraitWidth / 2;
    let photo: HTMLImageElement | undefined;
    let showLabel = false;
    let focused = false;
    let disposed = false;

    function draw() {
        if (!ctx || disposed) return;
        ctx.clearRect(0, 0, portraitWidth, portraitHeight);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, 128, 122, 0, 2 * Math.PI);
        ctx.clip();
        ctx.fillStyle = node.color;
        ctx.fillRect(cx - 128, 0, 256, 256);
        if (photo) {
            const side = Math.min(photo.naturalWidth, photo.naturalHeight);
            ctx.drawImage(photo, (photo.naturalWidth - side) / 2,
                (photo.naturalHeight - side) / 2, side, side, cx - 128, 0, 256, 256);
        } else {
            ctx.font = "bold 84px Georgia, serif";
            ctx.fillStyle = "#fff8e8";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(node.label.trim().slice(0, 1).toUpperCase(), cx, 128);
        }
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, 128, 116, 0, 2 * Math.PI);
        ctx.strokeStyle = focused ? "#b58a40" : node.color;
        ctx.lineWidth = focused ? 19 : 12;
        ctx.stroke();

        if (showLabel) {
            // Wrap long names into two lines; the hover tooltip retains the full name.
            ctx.font = "bold 34px Georgia, serif";
            const maxWidth = portraitWidth - 30;
            const words = node.label.trim().split(/\s+/);
            const lines: string[] = [];
            let line = "";
            for (const word of words) {
                const next = line ? `${line} ${word}` : word;
                if (line && ctx.measureText(next).width > maxWidth) {
                    lines.push(line);
                    line = word;
                } else line = next;
            }
            if (line) lines.push(line);
            const displayed = lines.slice(0, 2);
            if (lines.length > 2) displayed[1] += "…";
            const boxWidth = Math.min(portraitWidth - 4, Math.max(100,
                ...displayed.map(value => ctx!.measureText(value).width + 26)));
            const boxHeight = displayed.length * 41 + 16;
            ctx.fillStyle = "#fff8e8";
            ctx.strokeStyle = focused ? "#b58a40" : "#c8b58e";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(cx - boxWidth / 2, 260, boxWidth, boxHeight, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#38231d";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            displayed.forEach((value, i) => ctx!.fillText(value, cx, 288 + i * 41, boxWidth - 20));
        }
        texture.needsUpdate = true;
    }
    draw();
    const material = new SpriteMaterial({
        map: texture, transparent: true, alphaTest: 0.02, depthWrite: false,
    });
    const sprite = new Sprite(material);
    sprite.center.set(0.5, 1 - 128 / portraitHeight);
    resizePortrait(sprite, node.important, false);
    void loadPortrait(node.portraitUrl).then(image => {
        // Ignore a late image load after the graph removed this sprite.
        if (disposed || !image) return;
        photo = image;
        draw();
    });
    return {
        sprite,
        setPresentation(label, isFocused) {
            if (disposed || (label === showLabel && isFocused === focused)) return;
            showLabel = label;
            focused = isFocused;
            draw();
        },
        dispose() {
            if (disposed) return;
            disposed = true;
            photo = undefined;
            texture.dispose();
            material.dispose();
        },
    };
}

export default function CharacterGraph3D({ novel }: { novel: Novel }) {
    const graph = useRef<Methods | undefined>(undefined);
    const canvas = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [showAll, setShowAll] = useState(false);
    const [floating, setFloating] = useState(true);
    const floatClock = useRef({ last: 0, seconds: 0, amount: 0 });
    useEffect(() => {
        const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
        const sync = () => setFloating(!preference.matches);
        sync();
        preference.addEventListener("change", sync);
        return () => preference.removeEventListener("change", sync);
    }, []);
    const [labelMode, setLabelMode] = useState<LabelMode>("key");
    const [query, setQuery] = useState("");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const [message, setMessage] = useState("");
    const portraitSprites = useRef(new Map<string, PortraitVisual>());
    const portraitHighlight = useRef<{ activeId: string | null; neighbors: Set<string>; labelMode: LabelMode }>({
        activeId: null, neighbors: new Set<string>(), labelMode: "key",
    });

    const renderNode = useCallback((node: GraphNode): Object3D => {
        const visual = makePortraitSprite(node);
        if (!visual) return null as unknown as Object3D;
        // The graph engine may recreate an object when its input changes.
        portraitSprites.current.get(node.id)?.dispose();
        portraitSprites.current.set(node.id, visual);
        const focus = portraitHighlight.current;
        const focused = node.id === focus.activeId;
        visual.sprite.material.opacity = focus.activeId && !focus.neighbors.has(node.id) ? 0.22 : 1;
        visual.setPresentation(shouldShowLabel(node, focus.labelMode, focus.activeId), focused);
        resizePortrait(visual.sprite, node.important, focused);
        return visual.sprite;
    }, []);

    useEffect(() => {
        const sprites = portraitSprites.current;
        return () => {
            for (const visual of sprites.values()) visual.dispose();
            sprites.clear();
        };
    }, []);

    const all = useMemo(() => makeGraph(novel), [novel]);
    const visible = useMemo(() => {
        const nodes = all.nodes.filter(n => showAll || n.important);
        const ids = new Set(nodes.map(n => n.id));
        return { nodes, links: all.links.filter(l => ids.has(l.fromId) && ids.has(l.toId)) };
    }, [all, showAll]);
    const neuronLayout = useMemo(() => buildNeuronLayout(visible.nodes, visible.links), [visible]);
    // Fix computed positions so the live simulation cannot shrink the branches.
    const graphData = useMemo(() => ({
        nodes: visible.nodes.map(node => {
            const p = neuronLayout[node.id];
            return { ...node, ...p, fx: p.x, fy: p.y, fz: p.z };
        }),
        links: visible.links.map(link => ({ ...link })),
    }), [visible, neuronLayout]);

    // Keep the D3 link force for resolving source/target objects, but remove
    // unused repulsion and centering. Nodes remain constrained at every tick.
    const graphReady = size.width > 0 && size.height > 0;
    useEffect(() => {
        if (!graphReady || !graph.current) return;
        graph.current.d3Force("charge", null);
        graph.current.d3Force("center", null);
    }, [graphReady]);
    const animateFloat = useCallback(() => {
        const clock = floatClock.current;
        const now = performance.now();
        const dt = clock.last ? Math.min(0.05, Math.max(0, (now - clock.last) / 1000)) : 0;
        clock.last = now;
        clock.seconds += dt;
        // Ease in/out rather than jumping when motion is switched on or off.
        clock.amount = floating ? Math.min(1, clock.amount + dt * 0.8) : Math.max(0, clock.amount - dt * 0.8);
        for (const node of graphData.nodes) {
            const anchor = neuronLayout[node.id];
            const offset = floatingOffset(node.id, clock.seconds, clock.amount);
            // onEngineTick runs before the renderer updates both nodes and links.
            node.x = node.fx = anchor.x + offset.x;
            node.y = node.fy = anchor.y + offset.y;
            node.z = node.fz = anchor.z + offset.z;
        }
    }, [floating, graphData, neuronLayout]);

    const byId = useMemo(() => new Map(visible.nodes.map(n => [n.id, n])), [visible]);
    const selected = selectedId ? byId.get(selectedId) : undefined;
    const activeId = hoveredId ?? selectedId;
    const adjacency = useMemo(() => {
        const index = new Map<string, Set<string>>();
        for (const node of visible.nodes) index.set(node.id, new Set([node.id]));
        for (const link of visible.links) {
            index.get(link.fromId)?.add(link.toId);
            index.get(link.toId)?.add(link.fromId);
        }
        return index;
    }, [visible]);
    const neighbors = useMemo(() => (activeId ? adjacency.get(activeId) : undefined) ?? new Set<string>(), [activeId, adjacency]);
    const nodeColor = useCallback((n: GraphNode) => n.id === activeId ? "#b58a40" : activeId && !neighbors.has(n.id) ? "#d3c5a5" : n.color, [activeId, neighbors]);
    const linkColor = useCallback((l: GraphLink) => activeId && l.fromId !== activeId && l.toId !== activeId ? "#d8ceb5" : l.color, [activeId]);
    const linkWidth = useCallback((l: GraphLink) => activeId ? (l.fromId === activeId || l.toId === activeId ? 2.1 : 0.45) : 0.9, [activeId]);
    useEffect(() => {
        portraitHighlight.current = { activeId, neighbors, labelMode };
        for (const [id, visual] of portraitSprites.current) {
            const node = byId.get(id);
            if (!node) {
                visual.dispose();
                portraitSprites.current.delete(id);
                continue;
            }
            const focused = id === activeId;
            visual.sprite.material.opacity = activeId && !neighbors.has(id) ? 0.22 : 1;
            visual.setPresentation(shouldShowLabel(node, labelMode, activeId), focused);
            resizePortrait(visual.sprite, node.important, focused);
        }
    }, [activeId, neighbors, labelMode, byId]);

    const normalizedQuery = normalize(query);
    const searchIndex = useMemo(() => visible.nodes.map(node => ({ node, names: [node.label, ...node.aliases].map(normalize) })), [visible]);
    const results = useMemo(() => normalizedQuery && !selected ? searchIndex
        .filter(record => record.names.some(name => name.includes(normalizedQuery)))
        .map(record => record.node) : [], [normalizedQuery, selected, searchIndex]);
    const illustratedCount = useMemo(() => visible.nodes.filter(n => n.portraitUrl).length, [visible]);

    useEffect(() => {
        const element = canvas.current;
        if (!element) return;
        const update = () => {
            const width = Math.floor(element.clientWidth);
            const height = Math.floor(element.clientHeight);
            setSize(prev => prev.width === width && prev.height === height ? prev : { width, height });
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const clear = useCallback(() => {
        setSelectedId(null);
        setHoveredId(null);
        setQuery("");
        setMessage("");
    }, []);
    function changeVisibility(value: boolean) {
        if (value === showAll) return;
        clear();
        setShowAll(value);
    }
    const select = useCallback((id: string, focus = false) => {
        const record = byId.get(id);
        if (!record) return;
        setSelectedId(id);
        setQuery(record.label);
        setMessage("");
        if (focus && graph.current) {
            const node = graphData.nodes.find(n => n.id === id) as NodeObject<GraphNode> | undefined;
            if (node && typeof node.x === "number" && typeof node.y === "number" && typeof node.z === "number") {
                const target = { x: node.x, y: node.y, z: node.z };
                const camera = graph.current.camera().position;
                const dx = camera.x - target.x, dy = camera.y - target.y, dz = camera.z - target.z;
                const length = Math.hypot(dx, dy, dz);
                const distance = 100;
                graph.current.cameraPosition(length > 0.001 ? {
                    x: target.x + dx / length * distance,
                    y: target.y + dy / length * distance,
                    z: target.z + dz / length * distance,
                } : { x: target.x, y: target.y, z: target.z + distance }, target, 650);
            }
        }
    }, [byId, graphData]);
    const fit = useCallback(() => {
        const instance = graph.current;
        const points = Object.values(neuronLayout);
        if (!instance || !points.length || !size.width || !size.height) return;
        const width = Math.max(...points.map(p => p.x)) - Math.min(...points.map(p => p.x)) + 84;
        const height = Math.max(...points.map(p => p.y)) - Math.min(...points.map(p => p.y)) + 84;
        const aspect = size.width / size.height;
        const camera = instance.camera() as { fov?: number };
        const fov = (camera.fov ?? 45) * Math.PI / 180;
        const distance = Math.max(height, width / aspect) / (2 * Math.tan(fov / 2)) * 1.12 + 44;
        instance.cameraPosition({ x: 0, y: 0, z: distance }, { x: 0, y: 0, z: 0 }, 450);
    }, [neuronLayout, size.width, size.height]);
    useEffect(() => {
        if (!size.width || !size.height) return;
        const frame = requestAnimationFrame(() => { fit(); });
        return () => cancelAnimationFrame(frame);
    }, [fit, size.width, size.height]);
    const handleNodeHover = useCallback((n: GraphNode | null) => setHoveredId(n?.id ?? null), []);
    const handleNodeClick = useCallback((n: GraphNode) => select(n.id, true), [select]);


    return (
        <div className="w-full min-w-0 bg-[#f6edcf] text-[#372b20]">
            <div className="grid min-w-0 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px]">
                <section className="min-w-0">
                    <div className="space-y-3 border-b border-[#d8c6a0] bg-[#fbf4df] p-4 sm:p-5">
                        <form className="relative flex flex-wrap gap-2" onSubmit={event => {
                            event.preventDefault();
                            const exact = results.find(n => normalize(n.label) === normalizedQuery);
                            if (exact || results.length === 1) select((exact ?? results[0]).id, true);
                            else setMessage(results.length ? "Choose a matching character." : "No matches in this view.");
                        }}>
                            <input type="search" aria-label="Search characters" placeholder="Search by name or alias..."
                                className="min-w-[150px] flex-1 rounded-md border border-[#c8b58e] bg-[#fffdf5] px-4 py-2.5 text-sm outline-none focus:border-[#31655e]"
                                value={query} onChange={e => { setQuery(e.target.value); setSelectedId(null); setHoveredId(null); setMessage(""); }} />
                            <button className={button} type="submit">Search</button>
                            <button className={button} type="button" onClick={clear}>Clear</button>
                            {results.length > 0 && <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-md border border-[#c8b58e] bg-[#fffdf5] shadow-lg">
                                {results.map(n => <button type="button" key={n.id} className="block w-full border-b border-[#e3d4b6] px-4 py-3 text-left text-sm hover:bg-[#f5ebd3]" onClick={() => select(n.id, true)}>{n.label}</button>)}
                            </div>}
                        </form>
                        {message && <p role="status" className="text-xs text-[#806b4b]">{message}</p>}
                        <div className="flex flex-wrap items-center gap-2">
                            {[false, true].map(value => <button type="button" key={String(value)} aria-pressed={showAll === value} onClick={() => changeVisibility(value)}
                                className={showAll === value ? "rounded-md border border-[#38231d] bg-[#38231d] px-3 py-2 text-sm text-[#fff8e8]" : button}>{value ? "All characters" : "Key characters"}</button>)}
                            <button type="button" className={button} onClick={() => { clear(); fit(); }}>Reset view</button>
                            <button type="button" className={button} aria-pressed={floating} onClick={() => setFloating(value => !value)}>{floating ? "Floating: On" : "Floating: Off"}</button>
                            <span className="text-xs text-[#806b4b]">{visible.nodes.length} of {all.nodes.length} characters</span>
                            <span className="text-xs text-[#806b4b]">{illustratedCount} illustrated</span>
                            <label className="flex items-center gap-2 text-xs text-[#604a32]">
                                Names
                                <select value={labelMode} onChange={e => setLabelMode(e.target.value as LabelMode)}
                                    className="rounded-md border border-[#c8b58e] bg-[#fff8e8] px-2 py-2 text-sm">
                                    <option value="key">Key characters</option>
                                    <option value="all">All characters</option>
                                    <option value="focus">On hover / selection</option>
                                </select>
                            </label>
                        </div>
                    </div>
                    <div ref={canvas} className="relative h-[520px] w-full overflow-hidden bg-[#f6edcf] sm:h-[660px] xl:h-[740px]" aria-label="Interactive three-dimensional character network">
                        {size.width > 0 && size.height > 0 && <ForceGraph3D<GraphNode, GraphLink>
                            ref={graph} graphData={graphData} width={size.width} height={size.height}
                            backgroundColor="#f6edcf" showNavInfo={false} numDimensions={3} controlType="orbit"
                            nodeRelSize={5} nodeResolution={18}
                            nodeVal={nodeValue}
                            nodeThreeObject={renderNode}
                            nodeThreeObjectExtend={false}
                            nodeLabel={nodeName} linkLabel={linkName}
                            nodeColor={nodeColor}
                            linkColor={linkColor}
                            linkWidth={linkWidth}
                            linkOpacity={0.76} linkCurvature={0.045}
                            warmupTicks={0} cooldownTicks={Infinity} cooldownTime={Infinity}
                            d3AlphaMin={0} d3AlphaDecay={0}
                            onEngineTick={animateFloat}
                            enableNodeDrag={false}
                            onNodeHover={handleNodeHover}
                            onNodeClick={handleNodeClick}
                            onBackgroundClick={clear}
                        />}
                        <div className="pointer-events-none absolute bottom-4 left-4 rounded-md border border-[#d8c6a0] bg-[#fff8e8]/95 px-3 py-2 text-xs text-[#604a32] shadow-sm">
                            Drag to orbit · Right drag to pan · Scroll or pinch to zoom · Anchored layout
                        </div>
                    </div>
                </section>
                <aside className="min-w-0 border-t border-[#d8c6a0] bg-[#fff8e8] p-5 xl:border-l xl:border-t-0">
                    <CharacterDetails novel={novel} selectedId={selectedId} onClear={clear}
                        onNavigate={id => select(id, true)} canNavigate={id => byId.has(id)} />
                </aside>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#d8c6a0] bg-[#fbf4df] px-5 py-4 text-xs">
                {[["Noli", "#31655e"], ["El Fili", "#92503d"], ["Shared", "#b58a40"], ["Family", "#7d6b9f"], ["Romantic", "#c05a83"], ["Alliance", "#45956c"], ["Conflict", "#b8483f"], ["Mentorship", "#b58a40"], ["Association", "#86765d"]].map(([name, color]) => <span key={name} className="flex items-center gap-2"><span className={`inline-block ${["Noli", "El Fili", "Shared"].includes(name) ? "h-3 w-3 rounded-full" : "h-1 w-5 rounded"}`} style={{ backgroundColor: color }} />{name}</span>)}
            </div>
        </div>
    );
}
