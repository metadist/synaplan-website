import { Terminal } from "@/components/mission/primitives";

/**
 * Two ways in from code: the OpenAI SDK against `/v1`, and Claude Code against
 * the Anthropic-compatible gateway. The key is read from the environment, so
 * the samples never show one.
 */
export function ApiSamples({
  apiBase,
  appBase,
  sdkTitle,
  sdkComment,
  claudeTitle,
  claudeComment,
}: {
  apiBase: string;
  appBase: string;
  sdkTitle: string;
  sdkComment: string;
  claudeTitle: string;
  claudeComment: string;
}) {
  return (
    <div className="grid gap-4">
      <Terminal title={sdkTitle}>
        <span className="mc-tok-cmd">import</span> os{"\n"}
        <span className="mc-tok-cmd">from</span> openai <span className="mc-tok-cmd">import</span> OpenAI{"\n"}
        {"\n"}
        client = OpenAI({"\n"}
        {"    "}base_url=<span className="mc-tok-str">&quot;{apiBase}&quot;</span>,{"\n"}
        {"    "}api_key=os.environ[<span className="mc-tok-str">&quot;SYNAPLAN_API_KEY&quot;</span>],{"\n"}
        ){"\n"}
        reply = client.chat.completions.create({"\n"}
        {"    "}<span className="mc-tok-dim">{sdkComment}</span>
        {"\n"}
        {"    "}model=os.environ[<span className="mc-tok-str">&quot;SYNAPLAN_MODEL&quot;</span>],{"\n"}
        {"    "}messages=[{"{"}<span className="mc-tok-str">&quot;role&quot;</span>: <span className="mc-tok-str">&quot;user&quot;</span>, <span className="mc-tok-str">&quot;content&quot;</span>: <span className="mc-tok-str">&quot;Hello&quot;</span>{"}"}],{"\n"}
        ){"\n"}
        <span className="mc-tok-cmd">print</span>(reply.choices[0].message.content)
      </Terminal>
      <Terminal title={claudeTitle}>
        <span className="mc-tok-dim">{claudeComment}</span>
        {"\n"}
        <span className="mc-tok-dim">$ </span>
        <span className="mc-tok-cmd">export</span> <span className="mc-tok-key">ANTHROPIC_BASE_URL</span>={appBase}{"\n"}
        <span className="mc-tok-dim">$ </span>
        <span className="mc-tok-cmd">export</span> <span className="mc-tok-key">ANTHROPIC_AUTH_TOKEN</span>=$SYNAPLAN_API_KEY{"\n"}
        <span className="mc-tok-dim">$ </span>
        <span className="mc-tok-cmd">claude</span>
        <span className="mc-cursor" />
      </Terminal>
    </div>
  );
}
