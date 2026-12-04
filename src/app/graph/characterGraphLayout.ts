/**
 * Shared relationship-community layout for RizalNet's 2D and 3D networks.
 *
 * Communities are calculated from the existing relationship edges only.
 * This changes visual placement, not character identities or relationships.
 */

export type LayoutNode = { id: string };
export type LayoutLink = {
    source: string;
    target: string;
    relationshipType?: string;
};

export type ClusterTarget3D = { x: number; y: number; z: number };

export type RelationshipCluster = {
    id: string;
    nodeIds: string[];
    weight: number;
};

export type RelationshipClusterLayout = {
    clusters: RelationshipCluster[];
    clusterByNode: Record<string, string>;
    targetByNode: Record<string, ClusterTarget3D>;
};

const RELATIONSHIP_WEIGHTS: Record<string, number> = {
    family: 4.2,
    romantic: 3.6,
    identity: 4.8,
    mentor: 2.8,
    ally: 2.0,
    association: 1.2,
    conflict: 1.0,
};

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function stableHash(value: string): string {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
}

function getWeight(type?: string): number {
    return RELATIONSHIP_WEIGHTS[type ?? "association"] ?? 1.2;
}

/**
 * Deterministic weighted label propagation. Strong family, romantic,
 * identity, and mentorship ties pull communities together; weaker cross-group
 * ties remain visible without forcing the entire network into one cluster.
 */
export function buildRelationshipClusters(
    inputNodes: LayoutNode[],
    inputLinks: LayoutLink[],
): RelationshipClusterLayout {
    const nodeIds = [...new Set(inputNodes.map(node => node.id))].sort();
    const adjacency = new Map<string, Map<string, number>>(
        nodeIds.map(id => [id, new Map<string, number>()]),
    );

    for (const link of inputLinks) {
        if (
            !adjacency.has(link.source) ||
            !adjacency.has(link.target) ||
            link.source === link.target
        ) {
            continue;
        }

        const weight = getWeight(link.relationshipType);
        const sourceNeighbors = adjacency.get(link.source)!;
        const targetNeighbors = adjacency.get(link.target)!;

        sourceNeighbors.set(
            link.target,
            (sourceNeighbors.get(link.target) ?? 0) + weight,
        );
        targetNeighbors.set(
            link.source,
            (targetNeighbors.get(link.source) ?? 0) + weight,
        );
    }

    const degree = new Map<string, number>();
    let totalWeight = 0;
    for (const id of nodeIds) {
        const value = [...adjacency.get(id)!.values()].reduce((sum, weight) => sum + weight, 0);
        degree.set(id, value);
        totalWeight += value;
    }

    const community = new Map<string, string>(nodeIds.map(id => [id, id]));

    if (totalWeight > 0) {
        const resolution = 1.0;

        for (let sweep = 0; sweep < 28; sweep += 1) {
            const totals = new Map<string, number>();
            for (const id of nodeIds) {
                const current = community.get(id)!;
                totals.set(current, (totals.get(current) ?? 0) + degree.get(id)!);
            }

            const order = [...nodeIds].sort((a, b) => degree.get(b)! - degree.get(a)! || a.localeCompare(b));
            if (sweep % 2 === 1) order.reverse();
            let moved = false;

            for (const id of order) {
                const current = community.get(id)!;
                const nodeDegree = degree.get(id)!;
                totals.set(current, Math.max(0, (totals.get(current) ?? 0) - nodeDegree));

                const neighborWeights = new Map<string, number>();
                for (const [neighborId, weight] of adjacency.get(id)!) {
                    const neighborCommunity = community.get(neighborId)!;
                    neighborWeights.set(
                        neighborCommunity,
                        (neighborWeights.get(neighborCommunity) ?? 0) + weight,
                    );
                }

                const candidates = new Set<string>([current, ...neighborWeights.keys()]);
                let bestCommunity = current;
                let bestScore =
                    (neighborWeights.get(current) ?? 0) -
                    (resolution * nodeDegree * (totals.get(current) ?? 0)) / totalWeight;

                for (const candidate of candidates) {
                    const score =
                        (neighborWeights.get(candidate) ?? 0) -
                        (resolution * nodeDegree * (totals.get(candidate) ?? 0)) / totalWeight;

                    // Keep the current community on ties to prevent layout jitter.
                    if (score > bestScore + 1e-8) {
                        bestScore = score;
                        bestCommunity = candidate;
                    }
                }

                community.set(id, bestCommunity);
                totals.set(bestCommunity, (totals.get(bestCommunity) ?? 0) + nodeDegree);
                if (bestCommunity !== current) moved = true;
            }

            if (!moved) break;
        }
    }

    const rawGroups = new Map<string, string[]>();
    for (const id of nodeIds) {
        const key = community.get(id)!;
        const members = rawGroups.get(key) ?? [];
        members.push(id);
        rawGroups.set(key, members);
    }

    const groupedMembers = [...rawGroups.values()]
        .map(members => members.sort())
        .sort((a, b) => b.length - a.length || a[0].localeCompare(b[0]));

    const clusters: RelationshipCluster[] = groupedMembers.map((members, index) => ({
        id: `cluster-${index + 1}-${stableHash(members.join("|"))}`,
        nodeIds: members,
        weight: members.reduce((sum, id) => sum + degree.get(id)!, 0),
    }));

    const clusterByNode: Record<string, string> = {};
    const targetByNode: Record<string, ClusterTarget3D> = {};
    const clusterCount = clusters.length;
    const anchorRadius = clusterCount <= 1
        ? 0
        : Math.max(170, Math.sqrt(clusterCount) * 56);

    clusters.forEach((cluster, clusterIndex) => {
        const t = clusterCount <= 1 ? 0.5 : (clusterIndex + 0.5) / clusterCount;
        const sphereY = 1 - 2 * t;
        const sphereRadius = Math.sqrt(Math.max(0, 1 - sphereY * sphereY));
        const angle = clusterIndex * GOLDEN_ANGLE;
        const anchor = {
            x: Math.cos(angle) * sphereRadius * anchorRadius,
            y: sphereY * anchorRadius,
            z: Math.sin(angle) * sphereRadius * anchorRadius,
        };

        const members = [...cluster.nodeIds].sort(
            (a, b) => degree.get(b)! - degree.get(a)! || a.localeCompare(b),
        );
        const localRadius = members.length <= 1 ? 0 : 28 + Math.sqrt(members.length) * 13;

        members.forEach((id, memberIndex) => {
            clusterByNode[id] = cluster.id;

            if (memberIndex === 0 || members.length === 1) {
                targetByNode[id] = { ...anchor };
                return;
            }

            const localIndex = memberIndex - 1;
            const localCount = members.length - 1;
            const localY = 1 - (2 * (localIndex + 0.5)) / localCount;
            const localR = Math.sqrt(Math.max(0, 1 - localY * localY));
            const localAngle = localIndex * GOLDEN_ANGLE + clusterIndex * 0.71;

            targetByNode[id] = {
                x: anchor.x + Math.cos(localAngle) * localR * localRadius,
                y: anchor.y + localY * localRadius,
                z: anchor.z + Math.sin(localAngle) * localR * localRadius,
            };
        });
    });

    return { clusters, clusterByNode, targetByNode };
}
