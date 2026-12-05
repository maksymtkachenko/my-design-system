# Native Figma motion references

Source: FDS.Components.TV, file VcHiHVsMNbOJF3SkXeBbbw, component set 8575:630, exported through Figma's native `export_video` on 2026-12-04 at 5 fps and 212px width. These are exact frames at 0, 1, 2, 3, 4 and 5 seconds (indices 0, 5, 10, 15, 20, 25), cropped to each component: Large (20,20,172,172) and Medium (70,262,72,72).

They are native reference renders, not screenshots generated from the React implementation. The regression compares the colored arc area and bidirectional silhouette coverage, allowing one browser frame plus video compression/antialiasing. Rotation-only rendering fails this reference because the native arc grows and shrinks.
