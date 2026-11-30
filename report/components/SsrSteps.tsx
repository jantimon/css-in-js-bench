import React from "react";

const ICONS = {
  render: <path d="M5.5 4 1.5 8l4 4M10.5 4l4 4-4 4" />,
  send: <path d="M14.5 1.5 7 9M14.5 1.5 10 14.5 7 9 1.5 6z" />,
};

const EXPLAIN = {
  render: "The render part includes all steps during SSR that turn the app into an HTML string.",
  send: "The send part turns the rendered HTML string into bytes and writes them to the HTTP response. Processing more HTML data takes more time.",
};

/** Capsule beside a server chart title: the steps its timer covers. A step it leaves out is struck through. */
export function SsrSteps({ send }: { send: boolean }) {
  const steps = [
    ["render", true],
    ["send", send],
  ] as const;
  return (
    <span className="ssr-steps" tabIndex={0} role="group" aria-label={send ? "Measures render and send" : "Measures render, without send"}>
      {steps.map(([name, on]) => (
        <span className={"ssr-step" + (on ? "" : " off")} key={name} aria-hidden="true">
          <svg viewBox="0 0 16 16" width="13" height="13">
            {ICONS[name]}
            {on ? null : (
              <>
                <path className="ssr-slash-gap" d="M2.6 1.4 14.6 13.4" />
                <path d="M1.5 1.5 14.5 14.5" />
              </>
            )}
          </svg>
          <span>{name}</span>
        </span>
      ))}
      <span className="tip" data-screen-only>
        {steps.map(([name, on]) => (
          <span className="tip-p" key={name}>
            <b>{name}{on ? "" : " (not measured here)"}:</b>
            <br />
            {EXPLAIN[name]}
          </span>
        ))}
      </span>
    </span>
  );
}
