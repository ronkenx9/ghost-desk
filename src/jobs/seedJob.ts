// Anonymised demo job for the video walkthrough.
// Based on a real motion design project brief.
// No real client name, no real personal data.

import type { Job } from "@shared/types";

export const SEED_JOB: Job = {
  id: "seed-job-2026",
  title: "Brand Launch Film",
  clientName: "Studio Noire",
  brief: `Hi — thanks for getting back to me.

We're launching a new creative studio in January and need a short brand film (60–90 seconds) to go on the homepage and LinkedIn. The studio focuses on spatial design and experiential retail, so the aesthetic should feel architectural — clean but warm, not cold.

I want it to tell the story of how we started: three friends, a rented studio in Yaba, a first client who took a chance on us. We have some photos and a few short video clips we can share.

Music should feel cinematic but not dramatic. We're not trying to be Zara.

Budget is flexible but I'd want a rough cost before we commit — we've been burnt before by scope creep. We need this by the third week of December. Can you do that?

Also — do you do still photography? I know that's a separate thing but I wanted to ask while I had you.`,
  invoices: [
    {
      id: "inv-seed-001",
      clientName: "Studio Noire",
      amount: 350000, // ₦3,500 in kobo (minor units)
      currency: "NGN",
      issuedOn: "2026-10-28",
      dueOn: "2026-11-11",
      status: "due",
      lastContactOn: "2026-11-01",
    },
  ],
  updatedAt: "2026-11-15T10:00:00.000Z",
};
