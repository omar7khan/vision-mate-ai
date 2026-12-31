"use client";
import { useApp } from "./AppProvider";
import { Screen } from "./Screen";
import { StepHeading } from "./StepHeading";

/** Installing the app, privacy, and what the app cannot do. */
export function HelpScreen() {
  const { t } = useApp();
  return (
    <Screen>
      <StepHeading>{t.helpScreen.title}</StepHeading>
      {t.helpScreen.sections.map((section) => (
        <section key={section.heading} className="border-t-3 border-ink pt-4">
          <h2 className="text-2xl font-bold">{section.heading}</h2>
          <ul className="mt-2 list-disc space-y-2 ps-6 text-lg">
            {section.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </section>
      ))}
    </Screen>
  );
}
