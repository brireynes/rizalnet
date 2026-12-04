
"use client";

import dynamic from "next/dynamic";

const RizalNetPreview = dynamic(
    () => import("./RizalNetPreview"),
    {
        ssr: false,
        loading: () => (
            <div className="flex min-h-screen items-center justify-center">
                Loading RizalNet preview...
            </div>
        ),
    }
);

export default function PreviewPage() {
    return <RizalNetPreview />;
}
