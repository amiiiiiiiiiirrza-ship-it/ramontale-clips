import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./kit/theme";
import { ArchBridge } from "./shorts/real-test/ArchBridge";
import { AngleTest, ANGLE_TEST_END } from "./AngleTest";
import { CaptionTest } from "./CaptionTest";
import { DissolveTest } from "./DissolveTest";
import { PropsTest } from "./PropsTest";
import { PropsTest2 } from "./PropsTest2";
import { PropsTest3 } from "./PropsTest3";
import { PropsTest4 } from "./PropsTest4";
import { PropsTest5 } from "./PropsTest5";
import { PropsTest6 } from "./PropsTest6";
import { FarmPropsTest } from "./FarmPropsTest";
import { MarketPropsTest } from "./MarketPropsTest";
import { TestScene } from "./TestScene";
import { BoilerTest } from "./shorts/style-test/BoilerTest";
import { END as END_wt, Short as Short_wt } from "./shorts/water-tower/Short";
import { END as END_cl, Short as Short_cl } from "./shorts/canal-lock/Short";
import { END as END_wm, Short as Short_wm } from "./shorts/windmill/Short";
import { END as END_arch, Short as Short_arch } from "./shorts/arch-bridge/Short";

export const Root: React.FC = () => (
  <>
    <Composition id="AngleTest" component={AngleTest} durationInFrames={ANGLE_TEST_END} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="TestScene" component={TestScene} durationInFrames={150} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="PropsTest" component={PropsTest} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="PropsTest2" component={PropsTest2} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="PropsTest3" component={PropsTest3} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="PropsTest4" component={PropsTest4} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="PropsTest5" component={PropsTest5} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="PropsTest6" component={PropsTest6} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FarmPropsTest" component={FarmPropsTest} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="MarketPropsTest" component={MarketPropsTest} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="DissolveTest" component={DissolveTest} durationInFrames={135} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="StyleTest-boiler" component={BoilerTest} durationInFrames={150} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="RealTest-arch" component={ArchBridge} durationInFrames={150} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="CaptionTest" component={CaptionTest} durationInFrames={150} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Short-arch-bridge" component={Short_arch} durationInFrames={END_arch} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Short-water-tower" component={Short_wt} durationInFrames={END_wt} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Short-canal-lock" component={Short_cl} durationInFrames={END_cl} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Short-windmill" component={Short_wm} durationInFrames={END_wm} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
