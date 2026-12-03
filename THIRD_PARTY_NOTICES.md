# Asset and font provenance

The initial designs and SVG assets were supplied through the user's four FDS Figma libraries. Original file keys and node references are retained in figma/libraries.json, figma/icon-inventory.json, and figma/coverage.md.

The Iconography library describes its default icon set as Feather Icons by Cole Bemis, with 16px and 32px adaptations by Thomas Pernkopf. The reference site includes the [upstream Feather license](apps/docs/public/licenses/feather.txt).

The docs app bundles Inter through @fontsource/inter; its package includes the font's license and metadata. The React Native package uses system fonts and does not redistribute SF Pro font files.

The TV Button documentation bundles Plus Jakarta Sans Medium through @fontsource/plus-jakarta-sans. The package includes its font license and metadata. The TV component design comes from FDS.Components.TV, node 8518:1276; its four states contain no image or SVG assets.

This setup does not assign a new license to the source Figma libraries or declare the entire repository open source.
