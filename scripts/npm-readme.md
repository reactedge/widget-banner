# @reactedge/banner

Install with `npm install @reactedge/banner react react-dom` (React 19.2 or compatible 19.x).

```tsx
import "@reactedge/banner/styles.css";
import { WidgetComponent } from "@reactedge/banner/ssr";

export const Preview = ({ contract }: { contract: unknown }) => (
  <WidgetComponent contract={contract} />
);
```

For imperative mounting, import `Widget` from `@reactedge/banner` and call
`Widget({ container, contract, hydrate: true })` on a container holding matching
preview markup. Omit hydrate for an empty container.

Each slide needs an image. This example shows a single slide within `data.slides`.
See the [full contract](https://github.com/reactedge/widget-banner/blob/main/public/default.json).


An offer uses the `florist` theme by default. Its stylesheets load when the offer renders.
Plain images and custom React elements use the standard banner controls and styles.

```json
{
  "image": { "src": "/assets/banner/florist/931168.webp", "alt": "Red and ivory ranunculus" },
  "jsx": {
    "type": "offer",
    "theme": "florist",
    "label": "Seasonal offer",
    "heading": "Winter in",
    "emphasis": "Bloom",
    "description": "Hand-tied for the festive season.",
    "price": "£35",
    "action": { "label": "Enquire now", "href": "/contact?bouquet=Winter%20in%20Bloom" }
  }
}
```

Serve the contents of `public/assets/banner/florist/` at `/assets/banner/florist/`.
The host handles the enquiry route. Links accept root-relative paths or HTTP(S) URLs.

In a React host, pass a React element directly in the contract to render
custom content beside the image, for example `{ image, jsx: <Promotion /> }`.
Keep this contract in memory. JSON cannot serialize React elements and the
widget does not evaluate JSX strings. When hydrating, supply matching content
to the server and client.
