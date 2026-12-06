"use client";

import { useState } from "react";
import { ResourceCard } from "@/components/ui/resource-card";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const samples = [
  {
    title: "Balance a linear equation", subject: "Mathematics", chapter: "Algebra",
    introduction: "Use the same operation on both sides to find the missing number.",
    steps: ["Start with 3x + 5 = 20. Subtract 5 from both sides.", "Divide both sides by 3. Substitute your answer into the original equation to check it.", "Try another one on your own. What is x if 4x − 2 = 14?"],
    check: "For the first equation, x = 5 because 3 × 5 + 5 = 20. For the second, x = 4 because 4 × 4 − 2 = 14.",
  },
  {
    title: "Build a word notebook", subject: "Languages", chapter: "Vocabulary",
    introduction: "Take one familiar word from home or school and practise using it in context.",
    steps: ["Write the word and its meaning in your own words.", "Ask someone how to say it in Kannada, Hindi or English. Add that version beside it.", "Write a sentence in each language you chose. Read the sentences aloud."],
    check: "Does each sentence show what the word means? Ask a classmate to guess the meaning from your example.",
  },
  {
    title: "Plan a revision session", subject: "Study skills", chapter: "Study planner",
    introduction: "Choose one chapter and make a short plan you can finish today.",
    steps: ["Write one question you want to be able to answer.", "Give yourself five minutes to review your notes and five minutes to answer from memory.", "Compare your answer with the notes. Circle one detail to revisit tomorrow."],
    check: "A finished plan names the topic, the time you will spend and a way to check what you learned.",
  },
];

export function ResourceSamples() {
  const [sample, setSample] = useState<(typeof samples)[number] | null>(null);
  return (
    <section aria-label="Sample activities">
      <div className="grid gap-5 md:grid-cols-3">
        {samples.map((item) => <ResourceCard key={item.title} title={item.title} subject={item.subject}
          chapter={item.chapter} fileType="activity" onPreview={() => setSample(item)} />)}
      </div>
      <Dialog open={sample !== null} onOpenChange={(open) => { if (!open) setSample(null); }}>
        {sample && (
          <DialogContent>
            <DialogTitle className="pr-8">{sample.title}</DialogTitle>
            <DialogDescription className="mt-3">{sample.introduction}</DialogDescription>
            <ol className="my-5 list-decimal space-y-3 pl-6 text-sm leading-relaxed">
              {sample.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <details className="rounded-xl bg-warm-cream p-4 text-sm">
              <summary className="cursor-pointer font-semibold text-navy">Check your work</summary>
              <p className="mt-2 leading-relaxed">{sample.check}</p>
            </details>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
