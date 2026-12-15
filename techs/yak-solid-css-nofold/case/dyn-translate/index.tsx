import type { JSX } from "@solidjs/web";
import { css } from '@yak/solid';

interface P {
  translateX: number;
  children?: JSX.Element;
}

const TranslatedDot = (props: P) => (
  <div css={css`
      display:inline-block;width:8px;height:8px;
      transform: translateX(${() => props.translateX}px);
    `}>{props.children}</div>
);

export default (i: () => number) => {
  return <TranslatedDot translateX={i()}>{i()}</TranslatedDot>;
};
