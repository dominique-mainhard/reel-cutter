import React from "react";
import {Composition} from "remotion";
import {Reel} from "./Reel";
import {reels} from "./data";

export const RemotionRoot: React.FC = () => (
  <>
    {reels.map(({id, data}) => (
      <Composition key={id} id={id} component={Reel} defaultProps={{data}}
        durationInFrames={data.durationInFrames} fps={data.fps} width={data.width} height={data.height} />
    ))}
  </>
);
