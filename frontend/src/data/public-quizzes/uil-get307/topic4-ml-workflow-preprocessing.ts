import { PublicQuizTopic } from '@/types/public-quiz';

export const topic4MlWorkflowPreprocessing: PublicQuizTopic = {
  id: 'ml-workflow-preprocessing',
  title: 'ML Fundamentals, Workflow & Preprocessing',
  shortTitle: 'ML & Preprocessing',
  description:
    'E-T-P definition, ML vs conventional engineering flow, when to use ML, missing data & outliers, one-hot encoding, min-max normalization, feature selection (PCC), data splitting, and SMOTE.',
  icon: 'FileSpreadsheet',
  accent: 'orange',
  questions: [
    {
      id: 'g307-t4-q1',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'In the formal definition of **Machine Learning**, a computer program learns from experience $E$ with respect to task $T$ and performance measure $P$ if:',
      options: [
        { id: 'a', text: 'Its performance on $T$, measured by $P$, improves with experience $E$' },
        { id: 'b', text: 'Its source code rewrites $P$ whenever $T$ changes randomly' },
        { id: 'c', text: 'Its memory footprint decreases linearly as $E$ approaches zero' },
        { id: 'd', text: 'Its mathematical model eliminates the need for performance metric $P$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Machine Learning involves a computer program learning from experience $E$ with respect to task $T$ and performance measure $P$, such that its performance on $T$, as measured by $P$, **improves with experience $E$**.',
    },
    {
      id: 'g307-t4-q2',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'For an ML **spam filter**, what correctly identifies Experience ($E$), Task ($T$), and Performance Measure ($P$)?',
      options: [
        { id: 'a', text: '$E$: accuracy rate; $T$: training emails; $P$: flagging spam' },
        { id: 'b', text: '$E$: training emails; $T$: spam detection; $P$: accuracy fraction' },
        { id: 'c', text: '$E$: flagging spam; $T$: accuracy fraction; $P$: labeled emails' },
        { id: 'd', text: '$E$: hard-coded keyword rules; $T$: deleting emails; $P$: runtime' },
      ],
      correctAnswer: 'b',
      explanation:
        'In the spam filter example: $E$ is the **training set** of labeled spam and regular emails, $T$ is **detecting spam in fresh emails**, and $P$ is a metric such as the **fraction of emails correctly classified**.',
    },
    {
      id: 'g307-t4-q3',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'How does the **ML-based engineering design flow** fundamentally differ from the **conventional Non-ML design flow**?',
      options: [
        { id: 'a', text: 'Conventional uses math models; ML learns from datasets' },
        { id: 'b', text: 'ML flow never uses domain knowledge or error analysis loops' },
        { id: 'c', text: 'Conventional flow requires larger labeled datasets than ML models' },
        { id: 'd', text: 'ML flow guarantees exact closed-form physics equations for all tasks' },
      ],
      correctAnswer: 'a',
      explanation:
        'Conventional design builds an explicit mathematical model and hand-crafted algorithm from domain analysis. ML-based design feeds an **input dataset** to train an ML algorithm, iterating through error analysis until satisfactory.',
    },
    {
      id: 'g307-t4-q4',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'How can pre-existing **domain knowledge** still be incorporated into a Machine Learning workflow, as illustrated in image processing?',
      options: [
        { id: 'a', text: 'By replacing the dataset with manual if-else rules after deployment' },
        { id: 'b', text: 'By guiding hypothesis class choice (e.g., CNNs for invariance)' },
        { id: 'c', text: 'By disabling error analysis whenever visual features are present' },
        { id: 'd', text: 'By deleting all numerical features prior to model training' },
      ],
      correctAnswer: 'b',
      explanation:
        'Domain knowledge influences the choice of **hypothesis class**—for example, selecting **convolutional neural networks (CNNs)** in image processing to exploit visual features’ **translational invariance**.',
    },
    {
      id: 'g307-t4-q5',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'In deciding when to use ML, what is the difference between a **model shortage** and an **algorithmic insufficiency**?',
      options: [
        { id: 'a', text: 'Shortage: no physics model; insufficiency: optimization too complex' },
        { id: 'b', text: 'Model shortage means too few training samples; algorithmic insufficiency means too many CPU cores' },
        { id: 'c', text: 'Model shortage applies only to unsupervised learning; algorithmic insufficiency applies only to RL' },
        { id: 'd', text: 'Model shortage means missing labels; algorithmic insufficiency means categorical variables exist' },
      ],
      correctAnswer: 'a',
      explanation:
        '**Model shortage** occurs when lack of domain knowledge prevents building a physics-based mathematical model. **Algorithmic insufficiency** occurs when a model exists, but optimizing it is computationally too complex for the setting.',
    },
    {
      id: 'g307-t4-q6',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Which condition makes an engineering task **suitable** for Machine Learning according to the lecture guidelines?',
      options: [
        { id: 'a', text: 'The underlying phenomenon changes unpredictably every millisecond' },
        { id: 'b', text: 'A detailed transparent rule trace is strictly mandatory for every output' },
        { id: 'c', text: 'Sufficient training data exists and the target function is constant over time' },
        { id: 'd', text: 'The task relies exclusively on explicit common-sense logical deduction' },
      ],
      correctAnswer: 'c',
      explanation:
        'ML is favored when: (1) model shortage or algorithmic insufficiency exists, (2) a substantial training dataset exists/can be generated, (3) explicit common-sense logic is not needed, (4) black-box decisions are acceptable, and (5) the phenomenon is **constant over time**.',
    },
    {
      id: 'g307-t4-q7',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Which sequence correctly reflects the stages of the **Machine Learning Model Development Workflow**?',
      options: [
        { id: 'a', text: 'Gather $\\to$ Preprocess $\\to$ Select $\\to$ Split $\\to$ Balance $\\to$ Train/Test $\\to$ Deploy' },
        { id: 'b', text: 'Deployment $\\to$ Data splitting $\\to$ Data gathering $\\to$ Feature selection $\\to$ Preprocessing $\\to$ Model training' },
        { id: 'c', text: 'Model training $\\to$ Data gathering $\\to$ Hyperparameter tuning $\\to$ Preprocessing $\\to$ Data balancing $\\to$ Deployment' },
        { id: 'd', text: 'Feature selection $\\to$ Data balancing $\\to$ Data gathering $\\to$ Deployment $\\to$ Preprocessing $\\to$ Testing' },
      ],
      correctAnswer: 'a',
      explanation:
        'Figure 2 outlines: Data gathering $\\to$ Data preprocessing (cleaning, transformation, normalization, shuffling) $\\to$ Feature selection $\\to$ Data splitting $\\to$ Data balancing $\\to$ Model training, hyperparameter tuning, validation & testing $\\to$ Deployment.',
    },
    {
      id: 'g307-t4-q8',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Why is **data preprocessing** critical for gradient-based optimization algorithms?',
      options: [
        { id: 'a', text: 'Gradient methods need smooth data; outliers hinder convergence' },
        { id: 'b', text: 'Gradient methods can only process unnormalized categorical text strings' },
        { id: 'c', text: 'Gradient methods require missing values to initialize random weights' },
        { id: 'd', text: 'Gradient methods automatically duplicate noisy samples to prevent convergence' },
      ],
      correctAnswer: 'a',
      explanation:
        'Gradient-based optimization relies on smooth, continuous data surfaces; **outliers or abnormalities** distort gradients and hinder finding the global minimum.',
    },
    {
      id: 'g307-t4-q9',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Which of the following is **NOT** one of the five stated reasons why data preprocessing is necessary?',
      options: [
        { id: 'a', text: 'Garbage in, garbage out (data quality drives prediction quality)' },
        { id: 'b', text: 'Preventing overfitting to noise and errors in training data' },
        { id: 'c', text: 'Ensuring ethics and fairness by removing demographic bias' },
        { id: 'd', text: 'Guaranteeing that every model becomes a white-box symbolic prover' },
      ],
      correctAnswer: 'd',
      explanation:
        'The five stated reasons are: (i) Garbage in, garbage out, (ii) Overfitting prevention, (iii) Optimization smoothness, (iv) Efficiency (lower dimensionality), and (v) Ethics and fairness.',
    },
    {
      id: 'g307-t4-q10',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'In the **House Pricing Dataset** (Table 1, 7 rows, 6 features), row 5 is missing 5 out of 6 features, and the "Has flowers" column is missing 5 out of 7 instances. What is the recommended action?',
      options: [
        { id: 'a', text: 'Keep both and replace every blank cell with zero' },
        { id: 'b', text: 'Delete row 5 entirely and drop the "Has flowers" feature column' },
        { id: 'c', text: 'Duplicate row 5 three times and one-hot encode the missing values' },
        { id: 'd', text: 'Delete the entire dataset because any missing value invalidates ML' },
      ],
      correctAnswer: 'b',
      explanation:
        'When too many features are missing for an entry (row 5), delete that entire entry; when too many instances of a feature are missing ("Has flowers"), delete that feature column.',
    },
    {
      id: 'g307-t4-q11',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'In Table 1, the known values of "Distance from city centre (m)" are $30, 100, 70, 10, 200$ (with row 4 missing). What are the **mean** and **median** imputation values for row 4?',
      options: [
        { id: 'a', text: 'Mean $= 82\\text{ m}$, Median $= 70\\text{ m}$' },
        { id: 'b', text: 'Mean $= 70\\text{ m}$, Median $= 82\\text{ m}$' },
        { id: 'c', text: 'Mean $= 85\\text{ m}$, Median $= 100\\text{ m}$' },
        { id: 'd', text: 'Mean $= 68.3\\text{ m}$, Median $= 70\\text{ m}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Mean: $\\dfrac{30 + 100 + 70 + 10 + 200}{5} = \\dfrac{410}{5} = 82\\text{ m}$. Sorted values: $10, 30, 70, 100, 200 \\Rightarrow$ middle value (Median) $= 70\\text{ m}$.',
    },
    {
      id: 'g307-t4-q12',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'In Table 1, the 7 values for "No. of Bedrooms" are $3, 5, 4, 2, 4, 2, 2$. If a new record had a missing bedroom count and **mode imputation** were applied, what value would fill it?',
      options: [
        { id: 'a', text: '$2$' },
        { id: 'b', text: '$3$' },
        { id: 'c', text: '$4$' },
        { id: 'd', text: '$5$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Frequencies: $2$ appears $3$ times, $4$ appears $2$ times, $3$ and $5$ appear $1$ time each. The mode is **$2$**.',
    },
    {
      id: 'g307-t4-q13',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'In Table 1, the house areas ($\\text{m}^2$) are $100, 120, 80, 90, 60,$ and $2000$. What does the value $2000\\text{ m}^2$ represent?',
      options: [
        { id: 'a', text: 'A categorical feature requiring one-hot encoding' },
        { id: 'b', text: 'An extreme outlier relative to other instances' },
        { id: 'c', text: 'A normalized min-max score equal to unity' },
        { id: 'd', text: 'A synthetic minority sample generated by SMOTE' },
      ],
      correctAnswer: 'b',
      explanation:
        '$2000\\text{ m}^2$ is drastically larger than the other areas ($60$–$120\\text{ m}^2$), making it an **outlier** that must be addressed before modeling.',
    },
    {
      id: 'g307-t4-q14',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Why is **One-Hot Encoding** used during data transformation?',
      options: [
        { id: 'a', text: 'To scale continuous numeric variables into the interval $[0, 1]$' },
        { id: 'b', text: 'To convert categorical (non-numerical) features into binary vectors' },
        { id: 'c', text: 'To remove linearly correlated numerical columns from a table' },
        { id: 'd', text: 'To randomly permute rows prior to splitting into train and test sets' },
      ],
      correctAnswer: 'b',
      explanation:
        'Most ML algorithms cannot directly process categorical (non-numerical) features such as "Yes"/"No". **One-hot encoding** represents each possible category with a binary vector where **only one bit is `1` ("hot")** at a time.',
    },
    {
      id: 'g307-t4-q15',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'For "Has swimming pool" with 1st bit = "Yes" and 2nd bit = "No", how are the entries `"Yes"` and `"No"` represented in **one-hot encoding**?',
      options: [
        { id: 'a', text: '"Yes" $= 10$, "No" $= 01$' },
        { id: 'b', text: '"Yes" $= 11$, "No" $= 00$' },
        { id: 'c', text: '"Yes" $= 01$, "No" $= 10$' },
        { id: 'd', text: '"Yes" $= 10$, "No" $= 00$' },
      ],
      correctAnswer: 'a',
      explanation:
        'With bit 1 = "Yes" and bit 2 = "No", only one bit is hot (`1`): `"Yes"` is encoded as **`10`** and `"No"` is encoded as **`01`**.',
    },
    {
      id: 'g307-t4-q16',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'A categorical feature "Soil Type" has $5$ distinct classes (Clay, Sand, Silt, Loam, Peat). How many binary bits per sample does standard **one-hot encoding** require, and how many bits equal `1` in each encoded vector?',
      options: [
        { id: 'a', text: '$5$ bits total; exactly $1$ bit equals `1`' },
        { id: 'b', text: '$3$ bits total; up to $3$ bits equal `1`' },
        { id: 'c', text: '$5$ bits total; exactly $2$ bits equal `1`' },
        { id: 'd', text: '$4$ bits total; exactly $0$ bits equal `1`' },
      ],
      correctAnswer: 'a',
      explanation:
        'Standard one-hot encoding assigns $1$ bit per category ($5$ bits for $5$ categories), with **exactly one bit set to `1`** and the remaining $4$ bits set to `0`.',
    },
    {
      id: 'g307-t4-q17',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Why is **data normalization** necessary when features have vastly different numerical scales?',
      options: [
        { id: 'a', text: 'To prevent features with larger magnitudes from outweighing smaller ones' },
        { id: 'b', text: 'To convert continuous target variables into discrete binary classes' },
        { id: 'c', text: 'To guarantee that all features have zero correlation with each other' },
        { id: 'd', text: 'To increase the number of minority-class samples in imbalanced data' },
      ],
      correctAnswer: 'a',
      explanation:
        'Without scaling, features with large numerical ranges dominate distance metrics and gradients, biasing the model toward higher-magnitude features.',
    },
    {
      id: 'g307-t4-q18',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'Using the **Min-Max scaler** $x\'_i = \\dfrac{x_i - x_{\\min}}{x_{\\max} - x_{\\min}}$ on house areas $\\{60, 80, 90, 100, 120\\}\\text{ m}^2$, what is the normalized value $x\'$ for $x_i = 90\\text{ m}^2$?',
      options: [
        { id: 'a', text: '$0.25$' },
        { id: 'b', text: '$0.50$' },
        { id: 'c', text: '$0.67$' },
        { id: 'd', text: '$0.75$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Here $x_{\\min} = 60$ and $x_{\\max} = 120$: $$x\' = \\frac{90 - 60}{120 - 60} = \\frac{30}{60} = 0.50$$',
    },
    {
      id: 'g307-t4-q19',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'If the outlier $2000\\text{ m}^2$ is **NOT** removed from house areas ($x_{\\min}=60, x_{\\max}=2000$), what is the min-max scaled value of $x_i = 100\\text{ m}^2$?',
      options: [
        { id: 'a', text: '$0.0206$' },
        { id: 'b', text: '$0.0500$' },
        { id: 'c', text: '$0.2062$' },
        { id: 'd', text: '$0.6667$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$x\' = \\frac{100 - 60}{2000 - 60} = \\frac{40}{1940} \\approx 0.0206$$ This shows how an unremoved outlier compresses normal feature values near $0$.',
    },
    {
      id: 'g307-t4-q20',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'A temperature feature with $x_{\\min} = 20^\\circ\\text{C}$ and $x_{\\max} = 100^\\circ\\text{C}$ was min-max scaled to $x\'_i = 0.75$. What was the original unscaled temperature $x_i$?',
      options: [
        { id: 'a', text: '$60^\\circ\\text{C}$' },
        { id: 'b', text: '$75^\\circ\\text{C}$' },
        { id: 'c', text: '$80^\\circ\\text{C}$' },
        { id: 'd', text: '$95^\\circ\\text{C}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Solving $0.75 = \\dfrac{x_i - 20}{100 - 20}$ gives $x_i = 20 + 0.75(80) = 20 + 60 = 80^\\circ\\text{C}$.',
    },
    {
      id: 'g307-t4-q21',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Why is **data shuffling** performed before splitting a dataset?',
      options: [
        { id: 'a', text: 'To impute missing numerical entries with nearby row averages' },
        { id: 'b', text: 'To mix up samples and prevent ordering bias across subgroups' },
        { id: 'c', text: 'To sort samples strictly from smallest to largest target value' },
        { id: 'd', text: 'To compress feature dimensions prior to correlation filtering' },
      ],
      correctAnswer: 'b',
      explanation:
        'Data shuffling mixes all samples before dividing the dataset so that sequential ordering biases do not skew training, validation, and test subgroups.',
    },
    {
      id: 'g307-t4-q22',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'What are the **three categories** of **feature selection** techniques?',
      options: [
        { id: 'a', text: 'Wrapper, Filter, and Embedded methods' },
        { id: 'b', text: 'Oversampling, Undersampling, and SMOTE methods' },
        { id: 'c', text: 'Min-Max, Standard Scaler, and One-Hot methods' },
        { id: 'd', text: 'Holdout, K-Fold, and Bootstrap methods' },
      ],
      correctAnswer: 'a',
      explanation:
        'Feature selection techniques are grouped into **Wrapper** (uses the predictor itself), **Filter** (uses dataset statistics like correlation, ignoring the predictor), and **Embedded** (trade-off combining filter selection with wrapper validation).',
    },
    {
      id: 'g307-t4-q23',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'How does a **Wrapper** feature selection method differ from a **Filter** method?',
      options: [
        { id: 'a', text: 'Wrapper uses the predictor; Filter uses dataset statistics' },
        { id: 'b', text: 'Filter trains the predictor repeatedly on every subset; Wrapper ignores the predictor' },
        { id: 'c', text: 'Wrapper has lower computational cost than Filter on high-dimensional data' },
        { id: 'd', text: 'Filter requires labeled neural networks; Wrapper works only on text strings' },
      ],
      correctAnswer: 'a',
      explanation:
        'Wrapper methods evaluate candidate feature subsets using the **predictor itself** (high compute cost), whereas Filter methods ignore the predictor and rank features by dataset properties such as **Pearson Correlation Coefficient**.',
    },
    {
      id: 'g307-t4-q24',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Why is the **Embedded** feature selection method described as a trade-off between Wrapper and Filter methods?',
      options: [
        { id: 'a', text: 'It deletes half the features randomly and keeps the remaining half' },
        { id: 'b', text: 'It selects features in filter mode and validates performance in wrapper mode' },
        { id: 'c', text: 'It replaces all correlated features with synthetic SMOTE samples' },
        { id: 'd', text: 'It avoids both correlation analysis and model error evaluation' },
      ],
      correctAnswer: 'b',
      explanation:
        'Because wrappers are computationally expensive and filters may yield suboptimal subsets, the **embedded** method balances both by selecting features in filter mode and validating performance via wrapper mode.',
    },
    {
      id: 'g307-t4-q25',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'Two numerical features $X$ and $Y$ have sample covariance $\\text{cov}(x,y) = 18$ and standard deviations $\\sigma_x = 4$, $\\sigma_y = 5$. What is their **Pearson Correlation Coefficient** $\\rho_{x,y}$?',
      options: [
        { id: 'a', text: '$0.45$' },
        { id: 'b', text: '$0.72$' },
        { id: 'c', text: '$0.90$' },
        { id: 'd', text: '$1.11$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$$\\rho_{x,y} = \\frac{\\text{cov}(x,y)}{\\sigma_x \\sigma_y} = \\frac{18}{4 \\times 5} = \\frac{18}{20} = 0.90$$',
    },
    {
      id: 'g307-t4-q26',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'Compute the Pearson Correlation Coefficient $\\rho_{x,y}$ for $X = [2, 4, 6]$ and $Y = [5, 9, 13]$.',
      options: [
        { id: 'a', text: '$-1.00$' },
        { id: 'b', text: '$0.00$' },
        { id: 'c', text: '$0.85$' },
        { id: 'd', text: '$+1.00$' },
      ],
      correctAnswer: 'd',
      explanation:
        '$\\bar{x}=4, \\bar{y}=9$. Deviations: $x_i-\\bar{x} = [-2, 0, 2]$, $y_i-\\bar{y} = [-4, 0, 4]$. Numerator $= 8+0+8 = 16$; denominator $= \\sqrt{8}\\sqrt{32} = \\sqrt{256} = 16$. Thus $\\rho_{x,y} = 16/16 = +1.00$.',
    },
    {
      id: 'g307-t4-q27',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'Compute the Pearson Correlation Coefficient $\\rho_{x,y}$ for $X = [1, 2, 3, 4]$ and $Y = [2, 3, 5, 6]$.',
      options: [
        { id: 'a', text: '$0.85$' },
        { id: 'b', text: '$0.91$' },
        { id: 'c', text: '$0.99$' },
        { id: 'd', text: '$1.00$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$\\bar{x}=2.5, \\bar{y}=4$. $\\sum(x_i-\\bar{x})(y_i-\\bar{y}) = (-1.5)(-2)+(-0.5)(-1)+(0.5)(1)+(1.5)(2) = 7$. $\\sum(x_i-\\bar{x})^2 = 5$, $\\sum(y_i-\\bar{y})^2 = 10$. $$\\rho_{x,y} = \\frac{7}{\\sqrt{5 \\times 10}} = \\frac{7}{\\sqrt{50}} \\approx 0.99$$',
    },
    {
      id: 'g307-t4-q28',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'In **correlation-based feature selection**, what action is taken if the computed PCC between features $X$ and $Y$ exceeds a preset threshold?',
      options: [
        { id: 'a', text: 'Both features $X$ and $Y$ are duplicated to amplify signal strength' },
        { id: 'b', text: 'One redundant feature ($Y$) is dropped while $X$ is retained' },
        { id: 'c', text: 'Both features $X$ and $Y$ are deleted from the dataset' },
        { id: 'd', text: 'Feature $Y$ is converted to a binary one-hot vector' },
      ],
      correctAnswer: 'b',
      explanation:
        'When $|\\rho_{x,y}|$ exceeds the threshold, $X$ and $Y$ carry redundant linear information, so feature $Y$ is dropped while $X$ is selected.',
    },
    {
      id: 'g307-t4-q29',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'A dataset contains $1{,}200$ sensor records. Applying the typical **70% / 30% data split**, how many records go to training/validation and how many go to the test set?',
      options: [
        { id: 'a', text: '$840$ training/validation; $360$ test' },
        { id: 'b', text: '$960$ training/validation; $240$ test' },
        { id: 'c', text: '$700$ training/validation; $500$ test' },
        { id: 'd', text: '$600$ training/validation; $600$ test' },
      ],
      correctAnswer: 'a',
      explanation:
        'Training/validation $= 0.70 \\times 1200 = 840$ records; Test $= 0.30 \\times 1200 = 360$ records.',
    },
    {
      id: 'g307-t4-q30',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'Why is **data splitting** sometimes performed **before** the data preprocessing stage?',
      options: [
        { id: 'a', text: 'To prevent test-set data leakage into preprocessing statistics' },
        { id: 'b', text: 'To ensure outliers are placed exclusively inside the test set' },
        { id: 'c', text: 'To double the sample size available for min-max normalization' },
        { id: 'd', text: 'To avoid needing a validation set during hyperparameter tuning' },
      ],
      correctAnswer: 'a',
      explanation:
        'Splitting before preprocessing prevents **data leakage** (e.g., computing normalization min/max or imputation means using test-set statistics), ensuring an unbiased evaluation.',
    },
    {
      id: 'g307-t4-q31',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'What are the respective drawbacks of basic **oversampling** and **undersampling** for class-imbalanced datasets?',
      options: [
        { id: 'a', text: 'Oversampling overfits copies; undersampling drops key points' },
        { id: 'b', text: 'Oversampling deletes majority samples; undersampling duplicates minority samples' },
        { id: 'c', text: 'Oversampling reduces dimensionality; undersampling increases feature correlation' },
        { id: 'd', text: 'Oversampling eliminates variance; undersampling prevents gradient descent convergence' },
      ],
      correctAnswer: 'a',
      explanation:
        'Replicating minority samples (**oversampling**) causes **overfitting** to those repeated points, while removing majority samples (**undersampling**) may discard data points essential to representing the majority class.',
    },
    {
      id: 'g307-t4-q32',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'How does **SMOTE** (Synthetic Minority Oversampling Technique) overcome the overfitting drawback of naive oversampling?',
      options: [
        { id: 'a', text: 'By deleting all majority-class samples near the decision boundary' },
        { id: 'b', text: 'By linearly combining similar minority samples into new points' },
        { id: 'c', text: 'By replacing minority labels with continuous regression targets' },
        { id: 'd', text: 'By copying existing minority points unchanged into the test set' },
      ],
      correctAnswer: 'b',
      explanation:
        'Instead of duplicating existing minority points, **SMOTE** generates **new synthetic minority points** by linearly combining pairs of similar minority-class samples.',
    },
    {
      id: 'g307-t4-q33',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'Using SMOTE linear interpolation $x_{\\text{new}} = x_a + \\lambda(x_b - x_a)$ between two minority samples $x_a = (2, 6)$ and $x_b = (6, 10)$ with $\\lambda = 0.25$, what is the generated synthetic sample $x_{\\text{new}}$?',
      options: [
        { id: 'a', text: '$(3, 7)$' },
        { id: 'b', text: '$(4, 8)$' },
        { id: 'c', text: '$(5, 9)$' },
        { id: 'd', text: '$(2.5, 6.5)$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$x_{\\text{new}} = (2, 6) + 0.25(6 - 2,\\; 10 - 6) = (2, 6) + 0.25(4, 4) = (3, 7)$$',
    },
    {
      id: 'g307-t4-q34',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'What is the range of valid values for the **Pearson Correlation Coefficient** $\\rho_{x,y}$, and what do the two extreme values indicate?',
      options: [
        { id: 'a', text: '$[0, 1]$; $0$ means negative correlation and $1$ means positive correlation' },
        { id: 'b', text: '$[-1, +1]$; $-1$ is strong negative, $+1$ is strong positive' },
        { id: 'c', text: '$[-\\infty, +\\infty]$; larger magnitudes indicate larger sample variance' },
        { id: 'd', text: '$[-1, +1]$; $0$ indicates perfect linear dependence between $X$ and $Y$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$\\rho_{x,y} \\in [-1, +1]$: $-1$ denotes a high negative linear correlation, $+1$ denotes a strong positive linear correlation, and $0$ denotes no linear correlation.',
    },
    {
      id: 'g307-t4-q35',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'calculation',
      question:
        'Compute the Pearson Correlation Coefficient $\\rho_{x,y}$ for $X = [1, 2, 3]$ and $Y = [8, 5, 2]$.',
      options: [
        { id: 'a', text: '$-1.00$' },
        { id: 'b', text: '$-0.50$' },
        { id: 'c', text: '$0.00$' },
        { id: 'd', text: '$+1.00$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Here $Y = 11 - 3X$ is an exact negative linear function of $X$. $\\bar{x}=2, \\bar{y}=5$; $\\sum(x_i-\\bar{x})(y_i-\\bar{y}) = (-1)(3)+0+(1)(-3) = -6$; $\\sqrt{2}\\sqrt{18} = 6 \\Rightarrow \\rho_{x,y} = -6/6 = -1.00$.',
    },
    {
      id: 'g307-t4-q36',
      topicId: 'ml-workflow-preprocessing',
      difficulty: 'conceptual',
      question:
        'During **data gathering**, which data characteristics should be examined to ensure effective information extraction?',
      options: [
        { id: 'a', text: 'Non-Gaussianity, variable interactions, and time-series correlations' },
        { id: 'b', text: 'Only the file extension and alphabetic order of column names' },
        { id: 'c', text: 'Only the final test-set F1-score recorded after model deployment' },
        { id: 'd', text: 'Only the number of CPU cores available on the host machine' },
      ],
      correctAnswer: 'a',
      explanation:
        'Data gathering requires evaluating process operating conditions and inspecting statistical properties such as **non-Gaussianity**, **linear/nonlinear interactions**, and **time-series correlations**.',
    },
  ],
};
