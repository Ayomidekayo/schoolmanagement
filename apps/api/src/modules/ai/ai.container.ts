import type { AIProvider } from "./ai.provider.js";

import { RuleBasedAIProvider } from "./providers/rule-based.provider.js";
import { OpenAIProvider } from "./providers/openai.provider.js";

export function createAIProvider(): AIProvider {
  const provider =
    process.env.AI_PROVIDER ?? "rules";

  switch (provider) {
    case "rules":
      return new RuleBasedAIProvider();

    case "openai":
      return new OpenAIProvider();

    default:
      throw new Error(
        `Unsupported AI provider: ${provider}`,
      );
  }
}