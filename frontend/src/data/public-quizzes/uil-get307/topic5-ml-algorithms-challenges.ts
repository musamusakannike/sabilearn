import { PublicQuizTopic } from '@/types/public-quiz';

export const topic5MlAlgorithmsChallenges: PublicQuizTopic = {
  id: 'ml-algorithms-challenges',
  title: 'ML Paradigms, Challenges & Supervised Algorithms',
  shortTitle: 'ML Algorithms',
  description:
    'Model selection criteria, performance challenges (scalability, df, CoD, imbalance, heterogeneity), ML taxonomy, and Linear/Logistic Regression, DT, KNN, Naïve Bayes, SVM, and Random Forest.',
  icon: 'TrendingUp',
  accent: 'gold',
  questions: [
    {
      id: 'g307-t5-q1',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Which three information criteria are cited in the lecture notes as standard instruments for **model selection**?',
      options: [
        { id: 'a', text: 'Akaike (AIC), Bayesian (BIC), and Hannan-Quinn Criterion' },
        { id: 'b', text: 'RMSE, Mean Absolute Error, and Symmetric MAPE' },
        { id: 'c', text: 'Precision, True Positive Rate, and F1-Score' },
        { id: 'd', text: 'Modus Ponens, Modus Tollens, and Disjunctive Syllogism' },
      ],
      correctAnswer: 'a',
      explanation:
        'The ML community uses **Akaike Information Criterion (AIC)**, **Bayesian Information Criterion (BIC)**, and **Hannan-Quinn Criterion** as guidelines for model selection.',
    },
    {
      id: 'g307-t5-q2',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Which model type is recommended when training data exhibits **strong nonlinear relationships** versus **time-series dynamic features**?',
      options: [
        { id: 'a', text: 'Linear regression for nonlinear data; static k-means for time-series' },
        { id: 'b', text: 'ANN or SVR for nonlinear data; a dynamical learning method for time-series' },
        { id: 'c', text: 'Single decision tree for nonlinear data; one-hot encoding for time-series' },
        { id: 'd', text: 'Pearson correlation for nonlinear data; SMOTE for time-series' },
      ],
      correctAnswer: 'b',
      explanation:
        'Strong nonlinear relationships call for nonlinear models such as **Artificial Neural Networks (ANN)** or **Support Vector Regression (SVR)**, while time-series dynamics call for a **dynamical learning method**.',
    },
    {
      id: 'g307-t5-q3',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Why should the **test set** ideally be used **only once** to evaluate the final model selected during validation?',
      options: [
        { id: 'a', text: 'Because the validation loss is optimistically skewed by model selection' },
        { id: 'b', text: 'Because test sets automatically delete themselves after one epoch' },
        { id: 'c', text: 'Because test sets contain only unlabeled minority-class instances' },
        { id: 'd', text: 'Because validation sets always have higher error than test sets' },
      ],
      correctAnswer: 'a',
      explanation:
        'Because the model was selected to minimize validation loss, the validation generalization estimate is a **skewed (optimistic) approximation**. Evaluating once on an untouched test set yields an unbiased generalization estimate.',
    },
    {
      id: 'g307-t5-q4',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'When available data is too scarce for independent validation and test splits, which techniques are recommended?',
      options: [
        { id: 'a', text: 'Resampling (bagging, boosting) and Bayesian learning' },
        { id: 'b', text: 'Dropping 70% of features and skipping all error evaluation' },
        { id: 'c', text: 'Evaluating accuracy solely on memorized training instances' },
        { id: 'd', text: 'Applying BFS and DFS over the feature column headers' },
      ],
      correctAnswer: 'a',
      explanation:
        'When data is insufficient for independent validation/testing, **resampling techniques** (such as **bagging** and **boosting**) and **Bayesian learning algorithms** help assess and improve generalization.',
    },
    {
      id: 'g307-t5-q5',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'How does **Degrees of Freedom (df)** in Machine Learning relate to model complexity, with examples from Decision Trees and SVMs?',
      options: [
        { id: 'a', text: 'Estimated parameters (e.g., DT leaves or SVM training examples)' },
        { id: 'b', text: 'It refers solely to the number of missing cells deleted during preprocessing' },
        { id: 'c', text: 'It refers to the hardware clock frequency of CPUs, GPUs, TPUs, and ASICs' },
        { id: 'd', text: 'It refers strictly to the number of output classes in a confusion matrix' },
      ],
      correctAnswer: 'a',
      explanation:
        'In ML, **degrees of freedom (df)** denotes the number of parameters estimated from training data—for instance, the number of **terminal nodes (leaves)** in a decision tree or **training examples** in support vector machines.',
    },
    {
      id: 'g307-t5-q6',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'What are the **three main Class Imbalance Learning (CIL)** strategies identified in the lecture notes?',
      options: [
        { id: 'a', text: 'Data sampling, cost-sensitive algorithms, and ensembles' },
        { id: 'b', text: 'Min-max scaling, data shuffling, and one-hot encoding' },
        { id: 'c', text: 'Tree search, graph search, and uniform cost search' },
        { id: 'd', text: 'Forward chaining, backward chaining, and truth-table checking' },
      ],
      correctAnswer: 'a',
      explanation:
        'CIL addresses rare classes via: (1) **data sampling** (balancing classes before analysis), (2) **algorithm modification** (cost-sensitive penalties for misclassifying rare classes), and (3) **ensemble learning**.',
    },
    {
      id: 'g307-t5-q7',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'What four difficulties are caused by the **Curse of Data Dimensionality (CoD)** when a dataset has many features relative to sample count?',
      options: [
        { id: 'a', text: 'Repeated testing, sparsity, multicollinearity, and overfitting' },
        { id: 'b', text: 'Underfitting, missing labels, low latency, and high recall' },
        { id: 'c', text: 'Data leakage, class balance, zero variance, and tautology' },
        { id: 'd', text: 'Infinite loops, stack overflow, low branching, and bias' },
      ],
      correctAnswer: 'a',
      explanation:
        'The **Curse of Data Dimensionality (CoD)** arises when feature count is large relative to instances, causing **repeated testing**, **sparsity**, **multicollinearity**, and **overfitting**.',
    },
    {
      id: 'g307-t5-q8',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Which technique is cited for handling **heterogeneous data** (e.g., multi-omics and systems biology datasets with differing scales and modalities)?',
      options: [
        { id: 'a', text: 'Multiple kernel learning with distinct per-modality matrices' },
        { id: 'b', text: 'Converting every modality into a single 1-bit binary flag' },
        { id: 'c', text: 'Deleting every data type except the one with the smallest variance' },
        { id: 'd', text: 'Applying Breadth-First Search to align heterogeneous column names' },
      ],
      correctAnswer: 'a',
      explanation:
        '**Multiple kernel learning** handles heterogeneous data by computing distinct kernel matrices for each data modality/type and then combining them into a global model.',
    },
    {
      id: 'g307-t5-q9',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'What are the **three primary groups** of Machine Learning algorithms based on learning style and data usage?',
      options: [
        { id: 'a', text: 'Supervised, Unsupervised, and Reinforcement Learning' },
        { id: 'b', text: 'Narrow, General, and Super Learning' },
        { id: 'c', text: 'Wrapper, Filter, and Embedded Learning' },
        { id: 'd', text: 'Semantic, Syntactic, and Heuristic Learning' },
      ],
      correctAnswer: 'a',
      explanation:
        'ML algorithms are classified into **Supervised** (labeled data), **Unsupervised** (unlabeled data), and **Reinforcement Learning** (agent feedback via rewards/penalties).',
    },
    {
      id: 'g307-t5-q10',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Which two algorithms are explicitly noted as capable of being classified under **both** supervised and unsupervised learning?',
      options: [
        { id: 'a', text: 'Linear Regression and Support Vector Machines' },
        { id: 'b', text: 'Deep Learning and Naïve Bayes' },
        { id: 'c', text: 'K-Means Clustering and Q-Learning' },
        { id: 'd', text: 'Random Forest and Proximal Policy Optimization' },
      ],
      correctAnswer: 'b',
      explanation:
        'The lecture notes explicitly state that **Deep Learning** and **Naïve Bayes** can be classified under both supervised and unsupervised learning.',
    },
    {
      id: 'g307-t5-q11',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In **Unsupervised Learning** (Figure 3), which algorithms belong to **Clustering** versus **Dimensionality Reduction**?',
      options: [
        { id: 'a', text: 'Clustering: K-Means, Bayesian, Hierarchical; Dim. Red.: SVD, PCA, LDA' },
        { id: 'b', text: 'Clustering: Linear Regression, Logistic Regression; Dim. Reduction: DQN, Q-Learning' },
        { id: 'c', text: 'Clustering: SVD, PCA, LDA; Dim. Reduction: Random Forest, SVM, KNN' },
        { id: 'd', text: 'Clustering: PPO, Actor-Critic; Dim. Reduction: K-Means, Hierarchical' },
      ],
      correctAnswer: 'a',
      explanation:
        'Figure 3 divides Unsupervised ML into **Clustering** (K-Means, Bayesian, Distribution-based, Hierarchical) and **Dimensionality Reduction** (SVD, PCA, LDA).',
    },
    {
      id: 'g307-t5-q12',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In **Reinforcement Learning** (Figure 3), which algorithms are **Value-based** versus **Policy-based**?',
      options: [
        { id: 'a', text: 'Value-based: Deep Q Network (DQN) & Q-learning; Policy-based: PPO & Actor-critic' },
        { id: 'b', text: 'Value-based: PPO & Actor-critic; Policy-based: K-Means & PCA' },
        { id: 'c', text: 'Value-based: Random Forest & SVM; Policy-based: DQN & Q-learning' },
        { id: 'd', text: 'Value-based: Naïve Bayes & MLP; Policy-based: Linear & Logistic Regression' },
      ],
      correctAnswer: 'a',
      explanation:
        'Reinforcement Learning solves sequential decision-making via trial-and-error rewards/penalties, divided into **Value-based** (DQN, Q-learning) and **Policy-based** (Proximal Policy Optimization, Actor-critic).',
    },
    {
      id: 'g307-t5-q13',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'What distinguishes **Regression** from **Classification** in Supervised Learning?',
      options: [
        { id: 'a', text: 'Regression predicts continuous outputs; Classification predicts discrete class labels' },
        { id: 'b', text: 'Regression uses unlabeled data; Classification uses labeled reward signals' },
        { id: 'c', text: 'Regression predicts discrete class labels; Classification predicts continuous outputs' },
        { id: 'd', text: 'Regression requires two input features; Classification requires exactly one' },
      ],
      correctAnswer: 'a',
      explanation:
        'In supervised learning, **regression** outputs continuous numerical variables (e.g., tree age from height), whereas **classification** outputs discrete class labels (e.g., Breed A vs Breed B dog).',
    },
    {
      id: 'g307-t5-q14',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'How does genuine **learning** differ from **memorization** in supervised ML?',
      options: [
        { id: 'a', text: 'Memorization recalls $t_n \\in D$; learning generalizes to $x \\notin D$' },
        { id: 'b', text: 'Memorization generalizes to unseen test sets; learning only fits the training set' },
        { id: 'c', text: 'Memorization minimizes test error; learning maximizes training error' },
        { id: 'd', text: 'Memorization applies only to regression; learning applies only to clustering' },
      ],
      correctAnswer: 'a',
      explanation:
        '**Memorization** merely reproduces recorded targets $t_n$ for training inputs $x_n \\in D$, whereas **learning** extracts a predictor $\\hat{t}(x)$ that generalizes/extrapolates to unseen inputs outside $D$.',
    },
    {
      id: 'g307-t5-q15',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In the lecture’s **tree age regression** and **dog breed classification** examples, what are the respective inputs and outputs?',
      options: [
        { id: 'a', text: 'Tree: height $\\to$ age; Dog: weight & sniff time $\\to$ Breed A/B' },
        { id: 'b', text: 'Tree: age $\\to$ species (discrete); Dog: breed $\\to$ weight (continuous)' },
        { id: 'c', text: 'Tree: height $\\to$ breed (discrete); Dog: sniff time $\\to$ age (continuous)' },
        { id: 'd', text: 'Both examples use unsupervised K-means clustering without labels' },
      ],
      correctAnswer: 'a',
      explanation:
        'Tree height (input) predicts continuous tree age (regression, e.g., $4\\text{ m} \\to 7.5\\text{ years}$); dog weight and sniffing time (inputs) predict discrete Breed A or Breed B across a decision boundary (classification).',
    },
    {
      id: 'g307-t5-q16',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In **Linear Regression** $y = b_0 + b_1 x_1 + \\dots + b_n x_n$, how are the coefficients typically learned, and what two issues degrade its performance?',
      options: [
        { id: 'a', text: 'Gradient descent minimizing SSE; hurt by overfitting and outliers' },
        { id: 'b', text: 'Majority voting across bootstrap trees; degraded by balanced classes' },
        { id: 'c', text: 'Euclidean distance lookup with no training; degraded by linear separability' },
        { id: 'd', text: 'Bayes’ theorem with independence; degraded by smooth Gaussian features' },
      ],
      correctAnswer: 'a',
      explanation:
        'Linear Regression starts with random coefficients and uses **gradient descent** to iteratively minimize the **sum of squared errors (SSE)**. Both **overfitting** and **outliers** impair its performance.',
    },
    {
      id: 'g307-t5-q17',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'A multiple linear regression model is $y = 1.5 + 2.0 x_1 - 0.5 x_2 + 3.0 x_3$. What is the predicted target $\\hat{y}$ for input vector $(x_1, x_2, x_3) = (4, 6, 2)$?',
      options: [
        { id: 'a', text: '$11.5$' },
        { id: 'b', text: '$12.5$' },
        { id: 'c', text: '$15.5$' },
        { id: 'd', text: '$18.5$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$$\\hat{y} = 1.5 + 2.0(4) - 0.5(6) + 3.0(2) = 1.5 + 8.0 - 3.0 + 6.0 = 12.5$$',
    },
    {
      id: 'g307-t5-q18',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In a **Decision Tree (DT)**, how are predictions made at the **leaf nodes** for regression versus classification tasks?',
      options: [
        { id: 'a', text: 'Leaf mean for regression; predicted class for classification' },
        { id: 'b', text: 'Sigmoid probability for regression; Euclidean distance for classification' },
        { id: 'c', text: 'Maximum value in the leaf for regression; prior probability for classification' },
        { id: 'd', text: 'Sum of squared errors for regression; hyperplane margin for classification' },
      ],
      correctAnswer: 'a',
      explanation:
        'A DT splits inputs at decision nodes down to **leaf nodes** (no further splits): regression leaves output the **average** of leaf items, while classification leaves output the predicted **class**. A single DT is prone to overfitting.',
    },
    {
      id: 'g307-t5-q19',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Why is **K-Nearest Neighbors (KNN)** referred to as a **lazy learning** algorithm, and what happens if $k$ is chosen too small versus too large?',
      options: [
        { id: 'a', text: 'It has no explicit training phase; small $k$ causes overfitting, large $k$ oversmooths patterns' },
        { id: 'b', text: 'It trains slowly via backpropagation; small $k$ causes underfitting, large $k$ overfits' },
        { id: 'c', text: 'It drops 50% of training samples; small $k$ maximizes margin, large $k$ minimizes margin' },
        { id: 'd', text: 'It ignores distance metrics; small $k$ increases bias, large $k$ increases variance' },
      ],
      correctAnswer: 'a',
      explanation:
        'KNN stores training data without a dedicated training phase (**lazy learning**) and computes distances (often Euclidean) at query time. Small $k$ risks **overfitting** to local noise; large $k$ **smooths out** key local patterns.',
    },
    {
      id: 'g307-t5-q20',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'A KNN regressor has 4 training points with targets: $A(1,2): 10$, $B(6,8): 25$, $C(4,5): 14$, $D(0,4): 12$. Using Euclidean distance for query $q = (3,4)$ with $k = 3$, what is the predicted output?',
      options: [
        { id: 'a', text: '$11.5$' },
        { id: 'b', text: '$12.0$' },
        { id: 'c', text: '$15.25$' },
        { id: 'd', text: '$16.33$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Distances to $q(3,4)$: $d(q,C)=\\sqrt{1^2+1^2}=1.41$, $d(q,A)=\\sqrt{2^2+2^2}=2.83$, $d(q,D)=\\sqrt{3^2+0^2}=3.00$, $d(q,B)=\\sqrt{3^2+4^2}=5.00$. The $k=3$ nearest neighbors are $C(14), A(10), D(12)$, giving average $\\dfrac{14+10+12}{3} = 12.0$.',
    },
    {
      id: 'g307-t5-q21',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'Using the same four points $A(1,2): 10$, $B(6,8): 25$, $C(4,5): 14$, $D(0,4): 12$ and query $q = (3,4)$, what does KNN regression predict if $k = 1$?',
      options: [
        { id: 'a', text: '$10$' },
        { id: 'b', text: '$12$' },
        { id: 'c', text: '$14$' },
        { id: 'd', text: '$25$' },
      ],
      correctAnswer: 'c',
      explanation:
        'The single closest neighbor to $(3,4)$ is $C(4,5)$ at distance $\\sqrt{2} \\approx 1.41$, so $k=1$ predicts $C$’s target value **$14$**.',
    },
    {
      id: 'g307-t5-q22',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In **Binary Logistic Regression** $S(x; w) = \\dfrac{1}{1 + e^{-(w_0 + w_1 x_1 + \\dots + w_n x_n)}}$, what does the intercept $w_0$ represent, and what is the classification decision rule?',
      options: [
        { id: 'a', text: '$w_0$ is log-odds at $x=0$; $S \\ge 0.5$ positive, $S < 0.5$ negative' },
        { id: 'b', text: '$w_0$ is the Euclidean distance; $S \\ge 0$ is positive, $S < 0$ is negative' },
        { id: 'c', text: '$w_0$ is the class prior; $S > 1.0$ is positive, $S \\le 1.0$ is negative' },
        { id: 'd', text: '$w_0$ is the margin width; $S \\ge 0.75$ is positive, $S < 0.75$ is negative' },
      ],
      correctAnswer: 'a',
      explanation:
        '$w_0$ represents the **log-odds** of the outcome when all independent features are zero. The sigmoid outputs a probability in $(0,1)$: values **$\\ge 0.5$** map to the positive class ($1$), and **$< 0.5$** map to the negative class ($0$).',
    },
    {
      id: 'g307-t5-q23',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'How is **Logistic Regression** extended to handle **multiclass** classification problems?',
      options: [
        { id: 'a', text: 'Through a one-vs-all implementation' },
        { id: 'b', text: 'Through min-max feature scaling only' },
        { id: 'c', text: 'Through unsupervised K-means initialization' },
        { id: 'd', text: 'Through removing all but two target classes' },
      ],
      correctAnswer: 'a',
      explanation:
        'For multiclass classification, binary logistic regression can be extended via a **one-vs-all** (one-vs-rest) implementation.',
    },
    {
      id: 'g307-t5-q24',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'A binary logistic regression model has $z = w_0 + w_1 x_1 + w_2 x_2 = -1 + 0.5 x_1 + 1.0 x_2$. For input $(x_1, x_2) = (2, 0)$, what is the sigmoid output $S(x; w)$ and predicted class?',
      options: [
        { id: 'a', text: '$S = 0.50$; Positive class ($1$)' },
        { id: 'b', text: '$S = 0.50$; Negative class ($0$)' },
        { id: 'c', text: '$S = 0.73$; Positive class ($1$)' },
        { id: 'd', text: '$S = 0.27$; Negative class ($0$)' },
      ],
      correctAnswer: 'a',
      explanation:
        '$z = -1 + 0.5(2) + 1.0(0) = 0$. Therefore $S = \\dfrac{1}{1 + e^0} = \\dfrac{1}{2} = 0.50$. Since $S \\ge 0.5$, it is classified as **Positive ($1$)**.',
    },
    {
      id: 'g307-t5-q25',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'For a logistic regression model whose linear combination evaluates to $z = 2$, what is the predicted probability $S(z) = \\dfrac{1}{1 + e^{-z}}$ (using $e^{-2} \\approx 0.1353$)?',
      options: [
        { id: 'a', text: '$0.1192$ (Negative)' },
        { id: 'b', text: '$0.7311$ (Positive)' },
        { id: 'c', text: '$0.8808$ (Positive)' },
        { id: 'd', text: '$0.9526$ (Positive)' },
      ],
      correctAnswer: 'c',
      explanation:
        '$$S(2) = \\frac{1}{1 + e^{-2}} = \\frac{1}{1 + 0.1353} \\approx 0.8808 \\ge 0.5 \\;\\text{(Positive)}$$',
    },
    {
      id: 'g307-t5-q26',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'For a logistic regression model whose linear combination evaluates to $z = -1$ (using $e^{1} \\approx 2.7183$), what is $S(z)$ and the resulting class?',
      options: [
        { id: 'a', text: '$0.2689$ (Negative)' },
        { id: 'b', text: '$0.3679$ (Negative)' },
        { id: 'c', text: '$0.5000$ (Positive)' },
        { id: 'd', text: '$0.7311$ (Positive)' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$S(-1) = \\frac{1}{1 + e^{1}} = \\frac{1}{3.7183} \\approx 0.2689 < 0.5 \\;\\text{(Negative)}$$',
    },
    {
      id: 'g307-t5-q27',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Why is the **Naïve Bayes** classifier called "naïve"?',
      options: [
        { id: 'a', text: 'It assumes all input features are independent of one another' },
        { id: 'b', text: 'It ignores class prior probabilities $p(w_c)$ during inference' },
        { id: 'c', text: 'It cannot be applied to text classification or EEG signals' },
        { id: 'd', text: 'It assumes every class has an equal number of training samples' },
      ],
      correctAnswer: 'a',
      explanation:
        'The "naïve" label comes from its strong assumption that **all input characteristics are mutually independent** with no association between them.',
    },
    {
      id: 'g307-t5-q28',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In Bayes’ formula $p(w_c \\mid \\mathbf{x}) = \\dfrac{p(\\mathbf{x} \\mid w_c)\\, p(w_c)}{p(\\mathbf{x})}$, what are the names of the four terms in order: $p(w_c \\mid \\mathbf{x})$, $p(\\mathbf{x} \\mid w_c)$, $p(w_c)$, and $p(\\mathbf{x})$?',
      options: [
        { id: 'a', text: 'Posterior, likelihood, class prior, and normalizer' },
        { id: 'b', text: 'Likelihood, posterior, normalizing factor, and class prior' },
        { id: 'c', text: 'Class prior, posterior, likelihood, and log-odds' },
        { id: 'd', text: 'Posterior, class prior, normalizing factor, and likelihood' },
      ],
      correctAnswer: 'a',
      explanation:
        '$p(w_c|\\mathbf{x})$ is the **posterior**, $p(\\mathbf{x}|w_c)$ is the **likelihood**, $p(w_c)$ is the **class prior**, and $p(\\mathbf{x})$ is the **prior of the predictor (normalizing factor)**.',
    },
    {
      id: 'g307-t5-q29',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'In a binary Naïve Bayes classifier, class priors are $p(w_1)=0.30$ and $p(w_0)=0.70$, with likelihoods $p(\\mathbf{x}|w_1)=0.80$ and $p(\\mathbf{x}|w_0)=0.20$. What is the posterior probability $p(w_1 \\mid \\mathbf{x})$?',
      options: [
        { id: 'a', text: '$0.2400$' },
        { id: 'b', text: '$0.3800$' },
        { id: 'c', text: '$0.6316$' },
        { id: 'd', text: '$0.8000$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Evidence $p(\\mathbf{x}) = (0.80)(0.30) + (0.20)(0.70) = 0.24 + 0.14 = 0.38$. Posterior: $$p(w_1|\\mathbf{x}) = \\frac{0.24}{0.38} \\approx 0.6316$$',
    },
    {
      id: 'g307-t5-q30',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'A Naïve Bayes spam filter has $P(\\text{Spam})=0.4$, $P(\\text{Ham})=0.6$. For two independent keywords $x_1, x_2$: $P(x_1|\\text{Spam})=0.5, P(x_2|\\text{Spam})=0.6$; $P(x_1|\\text{Ham})=0.1, P(x_2|\\text{Ham})=0.2$. What is $P(\\text{Spam} \\mid x_1, x_2)$?',
      options: [
        { id: 'a', text: '$0.1200$' },
        { id: 'b', text: '$0.7500$' },
        { id: 'c', text: '$0.8333$' },
        { id: 'd', text: '$0.9091$' },
      ],
      correctAnswer: 'd',
      explanation:
        'By independence: $P(x_1,x_2|\\text{Spam})P(\\text{Spam}) = 0.5 \\times 0.6 \\times 0.4 = 0.120$. $P(x_1,x_2|\\text{Ham})P(\\text{Ham}) = 0.1 \\times 0.2 \\times 0.6 = 0.012$. Posterior: $\\dfrac{0.120}{0.120 + 0.012} = \\dfrac{0.120}{0.132} \\approx 0.9091$.',
    },
    {
      id: 'g307-t5-q31',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'How does a **Support Vector Machine (SVM)** select the optimal decision boundary, and what is its primary practical drawback?',
      options: [
        { id: 'a', text: 'Maximizes margin between classes with an optimal hyperplane; high compute cost on huge datasets' },
        { id: 'b', text: 'Minimizes margin between classes with random splits; prone to severe underfitting on small sets' },
        { id: 'c', text: 'Averages $k$ nearest Euclidean neighbors; cannot handle binary classification' },
        { id: 'd', text: 'Multiplies independent feature likelihoods; fails when features are numerical' },
      ],
      correctAnswer: 'a',
      explanation:
        'SVM finds the **optimal separating hyperplane** with the **largest margin** between classes, providing strong generalization and overfitting resistance. Its main drawback is **high computing load and lengthy training time** on large datasets.',
    },
    {
      id: 'g307-t5-q32',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'How does **Random Forest (RF)** construct its ensemble of decision trees and aggregate their outputs?',
      options: [
        { id: 'a', text: 'Bagging with replacement; mean (regression) or vote (classification)' },
        { id: 'b', text: 'Uses sequential boosting without replacement; takes the minimum leaf value for all tasks' },
        { id: 'c', text: 'Trains one deep tree on the test set; applies sigmoid thresholding at every internal node' },
        { id: 'd', text: 'Uses unsupervised K-means centroids; outputs the single tree with lowest training loss' },
      ],
      correctAnswer: 'a',
      explanation:
        'Random Forest builds multiple decision trees via **bagging** (bootstrap samples drawn with replacement), then combines them by **averaging** (regression) or **majority voting** (classification), substantially reducing overfitting compared to a single DT.',
    },
    {
      id: 'g307-t5-q33',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'calculation',
      question:
        'A Random Forest regressor consists of $5$ decision trees whose predictions for an input are $18.2, 20.4, 19.6, 21.0,$ and $20.8$. What is the ensemble’s final prediction?',
      options: [
        { id: 'a', text: '$19.6$' },
        { id: 'b', text: '$20.0$' },
        { id: 'c', text: '$20.4$' },
        { id: 'd', text: '$21.0$' },
      ],
      correctAnswer: 'b',
      explanation:
        'For regression, Random Forest averages the individual tree predictions: $$\\hat{y} = \\frac{18.2 + 20.4 + 19.6 + 21.0 + 20.8}{5} = \\frac{100.0}{5} = 20.0$$',
    },
    {
      id: 'g307-t5-q34',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Which supervised algorithm from Figure 3 appears under **both** Regression and Classification branches?',
      options: [
        { id: 'a', text: 'Decision Trees and K-Nearest Neighbours' },
        { id: 'b', text: 'K-Means Clustering and Hierarchical Clustering' },
        { id: 'c', text: 'Principal Component Analysis and SVD' },
        { id: 'd', text: 'Deep Q Network and Actor-Critic' },
      ],
      correctAnswer: 'a',
      explanation:
        'In Figure 3, **Decision Trees**, **K-Nearest Neighbours**, and **Logistic Regression** appear across the supervised branches, with DT and KNN explicitly discussed for both regression and classification.',
    },
    {
      id: 'g307-t5-q35',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'In evaluating **scalability** of an ML solution, which hardware and software factors directly impact computational requirements?',
      options: [
        { id: 'a', text: 'Input size, framework, processors, CV strategy, and architecture' },
        { id: 'b', text: 'Only the number of output classes in the confusion matrix table' },
        { id: 'c', text: 'Only whether the dataset uses English or Chinese text labels' },
        { id: 'd', text: 'Only the choice between Modus Ponens and Modus Tollens rules' },
      ],
      correctAnswer: 'a',
      explanation:
        'Scalability depends on experimental complexity, input size/format, software framework, processors (**CPUs, GPUs, TPUs, ASICs**), cross-validation strategy (holdout vs stratified K-fold), and architecture (e.g., FNN vs RNN).',
    },
    {
      id: 'g307-t5-q36',
      topicId: 'ml-algorithms-challenges',
      difficulty: 'conceptual',
      question:
        'Which real-world applications are explicitly listed for **Logistic Regression** versus **Naïve Bayes** in the lecture notes?',
      options: [
        { id: 'a', text: 'LR: trauma/heart/glaucoma; NB: text, credit scoring, EEG epilepsy' },
        { id: 'b', text: 'Logistic Regression: AGV routing; Naïve Bayes: 15-puzzle solving' },
        { id: 'c', text: 'Logistic Regression: clustering multi-omics; Naïve Bayes: continuous tree-age regression' },
        { id: 'd', text: 'Logistic Regression: reinforcement games; Naïve Bayes: hyperplane margin maximization' },
      ],
      correctAnswer: 'a',
      explanation:
        'The notes cite Logistic Regression for trauma care, patient severity, heart disease risk, early glaucoma detection, and adaptive object tracking; Naïve Bayes for text classification, credit scoring, emotion recognition, and epileptic episode detection from EEG.',
    },
  ],
};
