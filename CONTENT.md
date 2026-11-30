# Presentation content: Vector Embedding in Training Models

Source of truth for the website. Keep the wording; adapt the layout. Reference renders of the existing deck are in reference/deck-images/s01.png to s15.png (match their look).

## Team (SIDT CS1929, Group 15, Computer Science and Engineering, RV University Mysuru)
- Dibyanishant Sharma Sarker, 2RUA26CSE0034: slides 1-4 (Introduction)
- Shamit S Dev, 2RUA26CSE0120: slides 5-7 (The survey)
- Rohan K Sahoo, 2RUA26CSE0102: slides 8-11 (Problem and method)
- Vankadari Partha Sai, 2RUA26CSE0145: slides 12-15 (Impact and conclusion)
- Faculty In-charge: Dr. Prasad M, Assistant Professor, School of Engineering
- Footer on every slide: SIDT_CSE-2026 and the slide number. Do NOT add a 'Questions?' slide; the last slide just says Thank you.

## Assets
- assets/rvu-logo.png (original), assets/rvu-logo-white.png (for dark slides), assets/rvu-logo-indigo.png (for light slides)
- assets/flowchart.png (slide 11)
- assets/fonts/: Caladea (serif headings) and Carlito (sans body), local TTFs, use via @font-face
- Palette: indigo #2A2A6C (dark slides), lavender #EEF0FB (cards), accents #4F46E5 #14B8A6 #F59E0B #EC4899 #10B981, slate #64748B

## Slides

### Slide 1: Vector Embedding in Training Models  (id: cover)
On-slide text:
- Embeddings and representations in learning models: a survey of 30 journal papers and a plan to compare their training objectives
- Structured Innovation with Design Thinking (CS1929) Project
- Dibyanishant Sharma Sarker
- 2RUA26CSE0034
- Shamit S Dev
- 2RUA26CSE0120
- Rohan K Sahoo
- 2RUA26CSE0102
- Vankadari Partha Sai
- 2RUA26CSE0145
- Group 15 · Computer Science and Engineering, RV University Mysuru · Faculty In-charge: Dr. Prasad M

Speaker notes (Presenter: Dibyanishant (about 20 seconds)):
> Good morning everyone. We are Group 15, and our SIDT project is titled “Vector Embedding in Training Models”. I am Dibyanishant, and with me are Shamit, Rohan and Vankadari. Our project was guided by Dr. Prasad M.
> In this presentation we will explain what vector embeddings are, what we found by surveying thirty journal papers, the problems we identified, and the method we propose to solve them.

### Slide 2: Four parts, four presenters  (id: outline)
On-slide text:
- 1
- Introduction
- Slides 1–4
- What a vector embedding is, and why the training objective decides what it means
- Dibyanishant Sharma Sarker
- 2
- The survey
- Slides 5–7
- Thirty journal papers, one common notation and five families of training objectives
- Shamit S Dev
- 3
- Problem and method
- Slides 8–11
- What the literature leaves unresolved, our objectives and the step-by-step methodology
- Rohan K Sahoo
- 4
- Impact and conclusion
- Slides 12–15
- Advantages, disadvantages, applications, future scope and conclusion
- Vankadari Partha Sai

Speaker notes (Presenter: Dibyanishant (about 25 seconds)):
> Our presentation has four parts, and each of us will present one.
> I will introduce vector embeddings and explain why the way they are trained matters. Shamit will then describe our survey of thirty journal papers and the common framework we used to compare them. Rohan will present the problems we found, our objectives and our methodology. Finally, Vankadari will cover the advantages, disadvantages, applications and future scope, and conclude.

### Slide 3: What is a vector embedding?  (id: embedding)
On-slide text:
- An encoder turns each item into a short list of numbers, learned so that related items lie close together and unrelated items lie far apart.
- 1
- Raw input x
- Image, text, speech, graph
- Also faces, time series, clinical records
- 2
- Encoder f
- A learned network
- CNN, transformer, graph network
- 3
- Embedding z = f(x)
- A point in vector space
- Distance and direction carry meaning
- 4
- Downstream use
- Search, classify, transfer
- Done with simple geometry

Speaker notes (Presenter: Dibyanishant (about 1 minute)):
> Machine learning models rarely work on raw data directly. Older systems used hand-crafted features, such as edge histograms or word counts, which experts designed for one task and which worked poorly on the next.
> Representation learning replaces these with an encoder that is learned from data. The encoder maps each item, whether an image, a sentence, a speech clip, a node in a network or a patient record, to a vector embedding: a point in a space where distance and direction carry meaning.
> [Point along the pipeline] So the pipeline is: raw input, the encoder, the embedding, and then a downstream use. Once data is in this space, tasks like search, classification and clustering can be done with simple geometry, and an embedding learned on one large dataset can be reused for a new task with very little labelled data.

### Slide 4: The training objective decides what the vector means  (id: objective)
On-slide text:
- A
- Rebuild the input
- The encoder keeps whatever it needs to rebuild the input, including noise.
- Autoencoders [1], [2]
- B
- Recover a corrupted or hidden part
- The encoder learns robustness and context, because it must fill in what is missing.
- Denoising [2], HuBERT [10]
- C
- Pull matches close, push others apart
- The encoder learns similarity directly, from pairs that should or should not match.
- AM-Softmax [15], contrastive [21]
- Same encoder, different objective: a different embedding. Each subfield writes its objective in its own notation, so this shared structure is easy to miss.

Speaker notes (Presenter: Dibyanishant (about 1 minute 15 seconds)):
> The key point of our project is this: the vector is not given to the model, it is learned, and what it ends up representing depends on the objective used to train it.
> [Card A] An encoder trained to rebuild its input keeps whatever is needed to rebuild it, including noise.
> [Card B] One trained to recover a corrupted or masked input learns robustness and context, because it has to fill in what is missing.
> [Card C] One trained to pull matching pairs together and push other pairs apart learns similarity directly.
> So the same architecture can produce very different embeddings, and an embedding that does well on one benchmark may encode features that are useless for another task. Because each research area writes these objectives in different notation, the common structure is easy to miss.
> That is what our survey set out to examine. I will now hand over to Shamit, who will explain how we did the survey.

### Slide 5: Thirty journal papers, published 2010–2025  (id: survey)
On-slide text:
- Selection criteria
- 1
- Full journal articles only, not conference papers or preprints
- 2
- Journal indexed in Scopus and the Web of Science SCIE
- 3
- At most one paper per journal
- What the papers are
- 20 propose a new method · 2 are empirical comparison studies · 8 are reviews or surveys
- 30
- peer-reviewed journal papers
- 30
- different journals, one paper each
- 10
- thematic clusters
- 9
- data types, from images to clinical records

Speaker notes (Presenter: Shamit (about 1 minute)):
> Thank you, Dibyanishant. I will explain how we carried out our survey.
> We analysed thirty peer-reviewed journal papers published between 2010 and 2025. We used three selection criteria: each had to be a full journal article, not a conference paper or preprint; the journal had to be indexed in Scopus and the Web of Science; and we took at most one paper per journal. That means our thirty papers come from thirty different journals and research communities.
> Of these, twenty propose a specific method, two are empirical comparison studies and eight are reviews or surveys.
> We grouped them into ten clusters, including foundations of representation learning, graph embedding, cross-modal retrieval, speech, face recognition, contrastive learning and text embeddings. Together they cover nine data types: images, text, speech, graphs, faces, time series, hyperspectral data, clinical records and Web services.

### Slide 6: One common notation for every objective  (id: notation)
On-slide text:
- 1
- Encoder
- z = f(x)
- maps an input x to an embedding z
- 2
- Similarity
- s(zᵢ, zⱼ)
- compares two embeddings by distance or angle
- 3
- Loss
- L
- says which pairs should be close and which far apart
- The training signal that defines “close”
- the input itself
- a corrupted copy
- a masked part
- a graph neighbour
- a paired sample from another modality
- a class label
- a pseudo-label

Speaker notes (Presenter: Shamit (about 1 minute)):
> To compare papers from such different areas, we rewrote every training objective in one common notation.
> [Point to the cards] An encoder f maps an input x to an embedding z. A similarity function s compares two embeddings. And a loss L says which pairs should be close and which should be far apart.
> [Point to the chips] What really changes from one paper to the next is the training signal, the thing that decides which pairs count as close. It can be the input itself, a corrupted copy of it, a masked part, a neighbour in a graph, a matching sample from another modality such as an image and its caption, a class label, or a pseudo-label made by clustering.
> Once every paper is written this way, we can see which stage each paper changes and which stage it keeps fixed.

### Slide 7: Five families of training objectives  (id: families)
On-slide text:
- 1
- Reconstruction
- The input, or a clean copy of a corrupted input
- [1], [2], [13]
- 2
- Masked or contextual prediction
- Hidden speech frames, nearby codes in a record
- [7], [10], [19]
- 3
- Graph structure preservation
- Neighbours and communities in a network
- [5], [6], [25], [30]
- 4
- Margin and contrastive similarity
- Class labels, augmented views of one sample
- [15], [20], [21], [27]
- 5
- Cross-modal alignment and hashing
- Matching image–text pairs, shared binary codes
- [8], [9], [12], [29]
- Methods that look unrelated in their own fields are variations on one structure: an encoder, a similarity function and a rule for which pairs are close.

Speaker notes (Presenter: Shamit (about 1 minute 15 seconds)):
> When we rewrote all thirty objectives this way, most of them fell into just five families.
> [Go row by row, briefly]
> Reconstruction, where the model learns by rebuilding its input, as in autoencoders and denoising autoencoders.
> Masked or contextual prediction, where part of the input is hidden and the model must predict it. HuBERT does this for speech, and skip-gram models do it for medical codes.
> Graph structure preservation, where nodes that are connected in a network should have similar embeddings.
> Margin-based and contrastive similarity, used in face verification and contrastive learning, where matching samples are pulled together and others pushed apart.
> And cross-modal alignment and hashing, where images and text are mapped into a shared space or into compact binary codes for fast search.
> The main finding of the survey is that these methods, which look unrelated, are variations on one structure. The choice of training signal largely decides what an embedding represents. I will now hand over to Rohan, who will explain the problems we found.

### Slide 8: What the literature leaves unresolved  (id: problems)
On-slide text:
- 1
- Fragmented notation
- Each subfield writes objectives its own way
- 6
- Local versus global structure
- Neighbour-based encoders lose wider context
- 2
- Training signal rarely isolated
- Encoder, objective and data change together
- 7
- Weak transfer across domains
- Natural to medical images, lab to real-world faces
- 3
- Judged by downstream accuracy alone
- Little analysis of what the vectors encode
- 8
- Cost rarely reported
- Billion-parameter models, billion-vector search
- 4
- Sensitive settings
- Margin, temperature and noise level tuned per dataset
- 9
- Narrow evidence
- Few datasets, often one language or domain
- 5
- Unreliable supervision
- Noisy labels, pseudo-labels, unpaired data
- 10
- Low interpretability
- Individual dimensions carry no assigned meaning

Speaker notes (Presenter: Rohan (about 1 minute)):
> Thank you, Shamit. While reviewing the thirty papers, we recorded the limitations each one reported. Each of these ten problems appeared in several papers, across different data types and fields.
> I will highlight the most important ones.
> First, fragmented notation: every subfield writes its objective differently, so equivalent ideas look unrelated.
> Second, the training signal is rarely tested on its own. Papers change the encoder, the objective and the data at the same time, so we cannot tell what caused an improvement.
> Third, embeddings are judged almost only by downstream accuracy on a few benchmarks, with little analysis of what the vectors actually capture.
> Fourth, results depend on settings like the margin or temperature, which are tuned separately for each dataset.
> The others include noisy supervision, weak transfer between domains, the cost of training and search rarely being reported, narrow evidence from one language or domain, and the fact that embeddings are hard to interpret.

### Slide 9: Research gap and objectives  (id: gap)
On-slide text:
- Research gap
- No surveyed work writes embedding objectives in one framework and compares them under identical conditions.
- So the effect of the training signal, apart from the encoder, the data and the settings, has never been measured directly.
- Our objectives
- 1
- Review 30 studies across nine data types
- 2
- Rewrite every objective in one common notation
- 3
- Group them into families and list their limitations
- 4
- Compare one objective per family under identical conditions
- 5
- Measure sensitivity to the main settings
- 6
- Evaluate intrinsic quality, downstream accuracy and cost
- 7
- Derive design principles for choosing an objective

Speaker notes (Presenter: Rohan (about 50 seconds)):
> Taken together, these problems point to one research gap. [Read the statement on the left] No work in our survey writes the training objectives of embedding methods in one framework and compares them under identical conditions. So the effect of the training signal itself, separate from the encoder, the data and the settings, has never been measured directly.
> [Right side] Our objectives follow from this gap. First, review the thirty studies; second, rewrite every objective in one notation; third, group them into families. Then, compare one representative objective from each family under identical conditions, measure how sensitive each is to its settings, evaluate them on intrinsic quality, downstream accuracy and cost, and finally derive design principles for choosing an objective for a new task.

### Slide 10: Two phases, seven steps  (id: method)
On-slide text:
- Phase 1 · Structured survey
- 1
- Select 30 journal papers (2010–2025), one per journal
- 2
- Record input, encoder, objective, use and limitation for each
- 3
- Rewrite every objective in one notation: z = f(x), s, L
- 4
- Group into families and combine the limitations into problem statements
- Phase 2 · Controlled comparison
- 5
- For each family: implement one objective with a common encoder, data and training budget; vary one setting at a time; evaluate
- 6
- Repeat until every family has been tested
- 7
- Compare across families; derive design principles and a reusable evaluation protocol
- Input: 30 journal papers, public benchmark datasets, open-source tools
- Output: a common framework, measured comparisons, design principles

Speaker notes (Presenter: Rohan (about 1 minute)):
> Our methodology has two phases and seven steps.
> [Left card] Phase one is the structured survey, which we have completed and reported. We selected thirty journal papers, recorded five details for each one, rewrote every objective in the common notation, and grouped them into families. The limitations we recorded became our problem statements.
> [Right card] Phase two is the controlled comparison. For each family, we implement one representative objective using the same encoder, the same public data and the same training budget. Because everything except the training signal is fixed, any difference in the result can be traced to the objective. We then vary one main setting at a time, such as the margin or temperature, and evaluate each embedding. We repeat this until every family is tested, then compare the results and derive design principles.
> [Bottom] The input is the papers, public datasets and open-source tools; the output is a common framework, measured comparisons and design principles.

### Slide 11: Flowchart of the proposed method  (id: flowchart)
On-slide text:
- 1
- Survey steps run once
- Select papers, record details, rewrite objectives, group into families
- 2
- Inner loop: each setting value
- Train with the next value, then measure geometry, accuracy and cost
- 3
- Outer loop: each family
- Repeat until all five families are tested
- 4
- Result
- Design principles and a reusable evaluation protocol

Speaker notes (Presenter: Rohan (about 40 seconds)):
> This flowchart shows the same method visually.
> [Point down the left side] The first four boxes are the survey steps, which run once.
> Then there are two loops. The inner loop goes through each value of a setting: we train the embedding with that value and evaluate it, until no values are left. The outer loop moves to the next family of objectives, until all five families have been tested.
> When both loops finish, we derive the design principles and the evaluation protocol, and the process ends.
> That completes the methodology. I will now hand over to Vankadari, who will discuss the advantages, applications and future scope.

### Slide 12: What the approach offers, and where it is limited  (id: advantages)
On-slide text:
- Advantages
- Shared framework: methods from different fields become comparable
- Traceable results: gains are linked to the training signal
- Fuller picture: quality and cost reported together
- Reproducible: open-source tools, public datasets
- Practical guidance for choosing an objective
- Disadvantages
- Limited coverage: 30 papers, no conference papers
- Simplification: one notation may hide practical details
- Possible bias: one setup may favour some families
- Small scale: may not match industry-scale behaviour
- Large pre-trained models are not covered

Speaker notes (Presenter: Vankadari (about 1 minute)):
> Thank you, Rohan. Let us look at the strengths and weaknesses of our approach.
> [Advantages] First, a shared framework: writing all thirty objectives in one notation lets an idea from graphs, speech or faces be recognised and reused elsewhere. Second, traceable results: because we fix everything except the training signal, an improvement can be traced to its source. Third, we report intrinsic quality and cost alongside accuracy. Fourth, using open-source tools and public data makes every result reproducible. And fifth, the design principles give practical guidance.
> [Disadvantages] We are also honest about the limits. Thirty papers cannot cover the whole field, and we left out conference papers. One notation can hide practical details like sampling tricks. A single encoder and budget may suit some families better than others. Small experiments may not reflect industry scale. And large pre-trained transformer embeddings are not covered by our survey.

### Slide 13: Where vector embeddings are used  (id: applications)
On-slide text:
- 1
- Faces
- Verification, identification, expressions
- [14], [15], [16], [20]
- 2
- Cross-modal search
- Find images with text, and text with images
- [8], [9], [12]
- 3
- Speech
- Self-supervised representations for recognition
- [10]
- 4
- Similarity search
- Billion-vector search, Web service clustering
- [11], [30]
- 5
- Healthcare
- Medical images and health record prediction
- [18], [19]
- 6
- Text and language
- News classification, sentiment, word meaning
- [22]–[24], [26], [28]
- 7
- Graphs and knowledge
- Social networks, knowledge graph completion
- [13], [25], [29]
- 8
- Remote sensing
- Hyperspectral images, sensor time series
- [17], [21], [27]

Speaker notes (Presenter: Vankadari (about 50 seconds)):
> Vector embeddings are used across a wide range of real applications, and the papers we surveyed show eight of them.
> [Sweep across the grid] Face verification and expression recognition. Cross-modal search, such as finding images using a text query. Speech recognition. Large-scale similarity search and recommendation, where systems search through billions of vectors. Healthcare, including medical images and electronic health records. Text tasks like news classification and sentiment analysis. Graphs and knowledge bases, such as social networks. And remote sensing, including hyperspectral images and sensor time series.
> In every one of these areas, someone has to choose a training objective, so the design principles from our work apply to all of them.

### Slide 14: Future scope and conclusion  (id: future)
On-slide text:
- 1
- Larger, more varied data
- multilingual text, multivariate time series, larger graphs
- 2
- Large pre-trained models
- test whether the same families explain transformer embeddings
- 3
- A shared benchmark
- for embedding quality, bias and cost
- 4
- Interpretability and bias
- for high-stakes uses such as clinical decisions
- Conclusion
- Thirty methods that look unrelated share one structure, and the training signal largely decides what an embedding represents.
- Our framework, controlled comparison and evaluation protocol turn that finding into practical guidance for choosing a training objective.

Speaker notes (Presenter: Vankadari (about 1 minute)):
> Looking ahead, there are four directions for future work.
> First, moving from small benchmarks to larger and more varied data, such as multilingual text and larger graphs, with repeated runs and statistical tests.
> Second, extending the framework to large pre-trained transformer models, which are now used widely, for example in retrieval-augmented systems.
> Third, creating a shared benchmark for embeddings, so that results from different groups can be compared directly.
> And fourth, studying interpretability and bias, which matter for high-stakes uses like clinical decision support.
> [Conclusion box] To conclude: we examined thirty journal studies and found that methods which look unrelated share one structure, an encoder, a similarity function and a rule for which pairs are close. The choice of training signal largely decides what an embedding represents, yet it is rarely tested on its own. Our framework, controlled comparison and evaluation protocol are designed to turn that finding into practical guidance.

### Slide 15: Thank you  (id: thanks)
On-slide text:
- SIDT · CS1929 · Group 15
- Dibyanishant Sharma Sarker
- 2RUA26CSE0034
- Shamit S Dev
- 2RUA26CSE0120
- Rohan K Sahoo
- 2RUA26CSE0102
- Vankadari Partha Sai
- 2RUA26CSE0145
- Faculty In-charge: Dr. Prasad M, Assistant Professor, School of Engineering, RV University, Mysuru

Speaker notes (Presenter: Vankadari (about 15 seconds), then all four take questions):
> Thank you for listening.
> [Tip for questions] Answer questions on the part you presented:
> Dibyanishant: what embeddings are, why the objective matters.
> Shamit: how papers were selected, the notation, the five families.
> Rohan: the problems, the research gap, the methodology and flowchart.
> Vankadari: advantages, applications, future scope.
> Likely questions and short answers:
> • Why only journal papers? To ensure peer-reviewed, indexed sources, one per journal for variety.
> • What is a training signal? The thing that decides which pairs should be close: the input itself, a masked part, a label, a graph neighbour, and so on.
> • Have you run the experiments? Phase 1, the survey, is complete; Phase 2, the controlled comparison, is the proposed next stage.
> • Why does it matter? Choosing the wrong objective gives embeddings that encode the wrong features for the task.
