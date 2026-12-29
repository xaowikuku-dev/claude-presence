import { Resvg, initWasm } from "@resvg/resvg-wasm";
import wasm from "../node_modules/@resvg/resvg-wasm/index_bg.wasm";
import medium from "../node_modules/@expo-google-fonts/inter/Inter_500Medium.ttf";
import bold from "../node_modules/@expo-google-fonts/inter/Inter_800ExtraBold.ttf";

let ready;
export async function toPng(svg) {
  await (ready ||= initWasm(wasm));
  const r = new Resvg(svg, { font: { fontBuffers: [new Uint8Array(medium), new Uint8Array(bold)], defaultFontFamily: "Inter", loadSystemFonts: false } });
  return r.render().asPng();
}
