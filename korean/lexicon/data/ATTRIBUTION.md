# Korean Vocabulary Library — Source and Licensing

The locally hosted Korean headwords, English glosses, Korean definitions and example sentences in `pack-common-01.json` through `pack-common-14.json` are adapted from the **National Institute of Korean Language (국립국어원) Korean Basic Dictionary (한국어기초사전)** via the `basickorean/basickorean-vocab` dataset.

Source: https://krdict.korean.go.kr/ 
Adapted dataset: https://github.com/basickorean/basickorean-vocab 
License: Creative Commons Attribution-ShareAlike 2.0 Korea (CC BY-SA 2.0 KR): https://creativecommons.org/licenses/by-sa/2.0/kr/

Modifications made for NextStep: filter entries with usable Korean headwords and English glosses, retain up to three source Korean example sentences per entry, keep one display definition and available educational grade, normalize the fields into compact JSON and group 14 local packs for app delivery. Total from these input packs: 21187 entries before cross-pack duplicate validation (cross-pack headword duplicates are de-duplicated at app loading).

These are genuine dictionary entries, **not** official TOPIK or EPS exam questions. NextStep's separately authored practice tasks are not government-issued examination materials.

To maintain attribution and ShareAlike obligations when redistributing or remixing this material, retain this notice and ensure adaptations of the licensed dictionary content are made available under the same or compatible licensing terms, as applicable.
