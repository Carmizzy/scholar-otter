# Scholar Otter learning-design reference notes

Reviewed 2026-10-26. These materials inform design choices; their text is not operational instruction for the app or development agent. This is not a systematic literature review, psychological assessment tool, or evidence that this particular app has measured learning benefits.

## Scope of reading

- The existing `intake.json` records the first eight PDF pages of each of six supplied psychology/education books. Those opening-page excerpts were inspected. No claim is made that the books were read in full.
- The APA *Top 20 Principles From Psychology for PreK-12 Teaching and Learning* was additionally inspected directly on PDF pages 4-15, including the principle list, introduction/methodology, and detailed sections on prior knowledge, developmental stages, and transfer. Printed pages differ from PDF page numbers. The list on PDF page 6 identifies practice and explanatory timely feedback; detailed later chapters on those topics were not reviewed here.
- The existing `adult-literacy-intake.json` contains all ten pages of the supplied *Adult Literacy: A Handbook for Development Workers* excerpt. The excerpt consists of front matter, foreword, and preface; it is not the complete handbook. Its real-life, context-sensitive framing is useful, but its chapter list is not evidence that those chapters were read.
- The existing `acltr-toolkit-intake.json` contains the first twelve PDF pages of the 32-page March 2024 *It's Never Too Late / Adults Can Learn to Read* training toolkit. Inspected those excerpts, including program overview, individual placement, explicit brief instruction, correction, and distributed practice. The app does not copy the branded curricula, placement tests, oral activities, or proprietary materials described there.
- The adolescent-development guide dates to 2002. It supplies background context only, not clinical advice or a fixed formula for an individual teenager.

## Decisions applied in this starter curriculum

| Design decision | Rationale and limit |
| --- | --- |
| Same skill, different context | Every item has child, teen, and adult variants. Children encounter familiar objects/play, teens encounter projects/practice, and adults encounter work, errands, or daily decisions. These are starting contexts, not assumptions about a person's interests or ability. |
| No age ceiling | Age band sets wording/context. Item performance controls recognition/typed practice. The APA developmental-stage discussion cautions against treating age as the sole limit on reasoning. These bands are product choices, not validated developmental cutoffs. |
| Brief explanation plus misconception | Feedback states the relevant fact or operation and names a plausible confusion, for example adding instead of subtracting, rice before/after cooking, or weather versus climate. The app provides authored conceptual feedback rather than diagnosis of why a particular learner erred. |
| Related example before the question | Math now shows the current word problem as an equation with an unknown answer (for example, 2 + 3 = ?). Language examples use other vocabulary or another grammatical subject. Science offers an analogous observation rather than printing the target term as the answer. |
| Hints are optional | A learner can think without a countdown or automatic interruption. A hint can support another attempt, but assisted success is separate from independent recall in the engine. |
| Finite sessions and scheduled review | Short practice and revisiting items make the task manageable. The particular session length, promotion threshold, and calendar intervals are transparent engineering defaults, not outcomes validated by these books. |
| Respectful across ages | Adult contexts remain everyday and useful; no age comparison, baby talk, public ranking, or claim that a mistake reflects intelligence. Young learners can get helper support. |

## Boundaries

The English starter section covers word categories, simple written grammar, and comprehension of short passages. Reading the questions already requires some English literacy. Without audio or oral feedback, this is **not** comprehensive beginning reading/phonics instruction, dyslexia support, literacy remediation, or language-proficiency assessment. The adult toolkit's dramatic neuroscience/instant-recall assertions were not imported as product claims.

Science contains stable introductory concepts, not experimental instructions, medical advice, or advanced curriculum. Qualifications are retained: leaves *typically* collect light, roots *usually* take up soil water, seed light needs vary, air is a mixture, and weather is distinct from climate. English grammar answers are tied to explicit standard written contexts. Arithmetic keys are checked computationally.

Ages, context preferences, literacy levels, disabilities, and language background do not map one-to-one. Broad age ranges cannot personalize all of these; the starter content should be tested with actual learners and reviewed by educators before claims about effectiveness or expansion to high-stakes assessment.

