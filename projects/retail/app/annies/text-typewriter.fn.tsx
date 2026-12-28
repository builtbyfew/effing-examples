import { z } from "zod";
import { interBold, openSansSemiBold, robotoBold, loadFonts } from "~/fonts";
import type { Font } from "~/fonts";
import { tween } from "@effing/tween";
import { createCanvas, renderReactElement } from "@effing/canvas";
import type { RunnerArgs, AnnieRunnerReturn } from "@effing/fn";

const fontFamilySchema = z.enum(["Inter", "Roboto", "Open Sans"]);

// The loaded font and CSS weight for each allowed family — the renderer
// matches fonts by family/weight/style, so the weight set on the text must
// be the weight that was loaded (our Open Sans is 600, not bold).
const fontsByFamily: Record<
  z.infer<typeof fontFamilySchema>,
  { font: Font; fontWeight: number }
> = {
  Inter: { font: interBold, fontWeight: 700 },
  Roboto: { font: robotoBold, fontWeight: 700 },
  "Open Sans": { font: openSansSemiBold, fontWeight: 600 },
};

export const propsSchema = z.object({
  text: z.string(),
  fontSize: z.number().int().min(1),
  fontFamily: fontFamilySchema.optional(),
  fontColor: z.string().optional(),
  typingFrameCount: z.number().int().min(10).optional(),
  blinkingFrameCount: z.number().int().min(0).optional(),
  horizontalAlignment: z.enum(["left", "center", "right"]).optional(),
  verticalAlignment: z.enum(["top", "center", "bottom"]).optional(),
});

export type TextTypewriterProps = z.infer<typeof propsSchema>;

export const previewProps: TextTypewriterProps = {
  text: "Hello World!",
  fontSize: 72,
  fontFamily: "Inter",
  fontColor: "#ffffff",
  horizontalAlignment: "center",
  verticalAlignment: "center",
};

export async function* runner({
  props: {
    text,
    fontSize,
    fontFamily = "Inter",
    fontColor = "#ffffff",
    typingFrameCount,
    blinkingFrameCount = 60,
    horizontalAlignment = "center",
    verticalAlignment = "center",
  },
  bounds: { width, height },
}: RunnerArgs<TextTypewriterProps>): AnnieRunnerReturn {
  const { font, fontWeight } = fontsByFamily[fontFamily];
  const fonts = await loadFonts([font]);

  if (!typingFrameCount) {
    typingFrameCount = text.length * 3;
  }

  // Typing phase. Sampling at the frame's end (`upper`) makes the final
  // frame reach exactly 1.0, so the whole text is shown by the end of the
  // phase — `lower` never reaches 1 and would leave characters pending.
  yield* tween(typingFrameCount, async ({ upper: p }) => {
    const charsShown = Math.floor(p * text.length);
    const textToShow = text.slice(0, charsShown);
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");
    await renderReactElement(
      ctx,
      <TextTypewriterOverlay
        text={textToShow}
        fontSize={fontSize}
        fontFamily={fontFamily}
        fontWeight={fontWeight}
        fontColor={fontColor}
        horizontalAlignment={horizontalAlignment}
        verticalAlignment={verticalAlignment}
        cursorShown={true}
      />,
      { fonts },
    );
    return canvas.encode("qoi");
  });

  // Blinking cursor phase, up to blinkingFrameCount frames: the cursor turns
  // on and off every fifth of them. It stops on the cursor's last turn: FFS
  // holds an annie's last frame until its layer ends, so frames after it
  // would only repeat it.
  const cursorShownAt = (frame: number) =>
    Math.floor((frame * 5) / blinkingFrameCount) % 2 === 1;
  let frameCount = blinkingFrameCount;
  while (
    frameCount > 1 &&
    cursorShownAt(frameCount - 1) === cursorShownAt(frameCount - 2)
  ) {
    frameCount--;
  }
  yield* tween(frameCount, async (_, frame) => {
    const cursorShown = cursorShownAt(frame);
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");
    await renderReactElement(
      ctx,
      <TextTypewriterOverlay
        text={text}
        fontSize={fontSize}
        fontFamily={fontFamily}
        fontWeight={fontWeight}
        fontColor={fontColor}
        horizontalAlignment={horizontalAlignment}
        verticalAlignment={verticalAlignment}
        cursorShown={cursorShown}
      />,
      { fonts },
    );
    return canvas.encode("qoi");
  });
}

export function TextTypewriterOverlay({
  text,
  fontFamily = "Inter",
  fontWeight = 700,
  fontSize,
  fontColor = "#ffffff",
  horizontalAlignment = "center",
  verticalAlignment = "center",
  cursorShown,
}: {
  text: string;
  fontFamily?: string;
  fontWeight?: number;
  fontSize: number;
  fontColor?: string;
  horizontalAlignment?: "left" | "center" | "right";
  verticalAlignment?: "top" | "center" | "bottom";
  cursorShown: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: { top: "flex-start", center: "center", bottom: "flex-end" }[
          verticalAlignment
        ],
        justifyContent: {
          left: "flex-start",
          center: "center",
          right: "flex-end",
        }[horizontalAlignment],
        padding: 40,
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: fontSize,
          fontWeight,
          color: fontColor,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          textAlign: horizontalAlignment,
          whiteSpace: "nowrap",
        }}
      >
        {text}
        <span
          style={{
            height: fontSize,
            width: 3,
            display: "block",
            backgroundColor: fontColor,
            marginLeft: 4,
            verticalAlign: "middle",
            opacity: Number(cursorShown),
          }}
        />
      </div>
    </div>
  );
}
