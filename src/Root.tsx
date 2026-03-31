import { Composition } from "remotion";
import { LogoReveal } from "./LogoReveal";
import { Outro } from "./Outro";
import { MacBookShowcase } from "./MacBookShowcase";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LogoReveal"
        component={LogoReveal}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Outro"
        component={Outro}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MacBookShowcase"
        component={MacBookShowcase}
        durationInFrames={540}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
