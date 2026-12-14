import { PublicQuizTopic } from '@/types/public-quiz';

export const topic6ModelEvaluation: PublicQuizTopic = {
  id: 'model-evaluation',
  title: 'Model Evaluation Metrics & Calculations',
  shortTitle: 'Model Eval',
  description:
    'Regression error metrics (RMSE, MAE, MAPE, SMAPE), confusion matrix components (TP, TN, FP, FN), Accuracy, Recall (TPR), Precision, and F1-score worked calculations.',
  icon: 'Calculator',
  accent: 'violet',
  questions: [
    {
      id: 'g307-t6-q1',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'For regression error indicators (**RMSE, MAE, MAPE, SMAPE**), how does model accuracy relate to the numerical value of these metrics?',
      options: [
        { id: 'a', text: 'Higher values indicate higher accuracy across all regression targets' },
        { id: 'b', text: 'Lower values indicate higher prediction accuracy' },
        { id: 'c', text: 'Values must exceed $100\\%$ to confirm statistical significance' },
        { id: 'd', text: 'Negative values indicate optimal zero-error regression fit' },
      ],
      correctAnswer: 'b',
      explanation:
        'All four metrics measure prediction error between actual $y_i$ and predicted $\\hat{y}_i$: the more accurate the model, the **lower** the values of RMSE, MAE, MAPE, and SMAPE (reaching $0$ for perfect predictions).',
    },
    {
      id: 'g307-t6-q2',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'Why is **MAPE** problematic when actual target values $y_i$ are near zero, and why is **SMAPE** recommended instead?',
      options: [
        { id: 'a', text: 'MAPE divides by $y_i$; SMAPE uses both $|y_i|$ and $|\\hat{y}_i|$' },
        { id: 'b', text: 'MAPE squares errors while SMAPE takes the cube root of residuals' },
        { id: 'c', text: 'MAPE requires binary class labels while SMAPE accepts continuous values' },
        { id: 'd', text: 'MAPE ignores large positive errors while SMAPE ignores negative errors' },
      ],
      correctAnswer: 'a',
      explanation:
        'Because MAPE has $y_i$ alone in the denominator, values of $y_i \\approx 0$ cause severe bias or division by zero. **SMAPE** places both actual and predicted magnitudes in the denominator, making it more stable.',
    },
    {
      id: 'g307-t6-q3',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A regression model has actual values $y = [10, 20, 30, 40]$ and predicted values $\\hat{y} = [12, 18, 33, 37]$. Compute the **Mean Absolute Error (MAE)**.',
      options: [
        { id: 'a', text: '$2.00$' },
        { id: 'b', text: '$2.50$' },
        { id: 'c', text: '$2.55$' },
        { id: 'd', text: '$3.00$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Absolute errors: $|10-12|=2$, $|20-18|=2$, $|30-33|=3$, $|40-37|=3$. $$\\text{MAE} = \\frac{2 + 2 + 3 + 3}{4} = \\frac{10}{4} = 2.50$$',
    },
    {
      id: 'g307-t6-q4',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'For the same dataset $y = [10, 20, 30, 40]$ and $\\hat{y} = [12, 18, 33, 37]$, compute the **Root Mean Square Error (RMSE)**.',
      options: [
        { id: 'a', text: '$2.50$' },
        { id: 'b', text: '$2.55$' },
        { id: 'c', text: '$3.16$' },
        { id: 'd', text: '$6.50$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Squared errors: $2^2 + 2^2 + 3^2 + 3^2 = 4 + 4 + 9 + 9 = 26$. $$\\text{RMSE} = \\sqrt{\\frac{26}{4}} = \\sqrt{6.5} \\approx 2.55$$',
    },
    {
      id: 'g307-t6-q5',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'For $y = [10, 20, 30, 40]$ and $\\hat{y} = [12, 18, 33, 37]$, compute the **Mean Absolute Percentage Error (MAPE)**.',
      options: [
        { id: 'a', text: '$10.00\\%$' },
        { id: 'b', text: '$11.51\\%$' },
        { id: 'c', text: '$11.88\\%$' },
        { id: 'd', text: '$12.50\\%$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Percentage errors: $\\frac{2}{10}=20\\%$, $\\frac{2}{20}=10\\%$, $\\frac{3}{30}=10\\%$, $\\frac{3}{40}=7.5\\%$. $$\\text{MAPE} = \\frac{20 + 10 + 10 + 7.5}{4} = \\frac{47.5}{4} = 11.88\\%$$',
    },
    {
      id: 'g307-t6-q6',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'For $y = [10, 20, 30, 40]$ and $\\hat{y} = [12, 18, 33, 37]$, compute **SMAPE** using $\\text{SMAPE} = \\dfrac{100}{n}\\sum_{i=1}^n \\dfrac{|y_i - \\hat{y}_i|}{(|y_i| + |\\hat{y}_i|)/2}$.',
      options: [
        { id: 'a', text: '$10.75\\%$' },
        { id: 'b', text: '$11.51\\%$' },
        { id: 'c', text: '$11.88\\%$' },
        { id: 'd', text: '$12.40\\%$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Terms: $\\frac{2}{11}=18.18\\%$, $\\frac{2}{19}=10.53\\%$, $\\frac{3}{31.5}=9.52\\%$, $\\frac{3}{38.5}=7.79\\%$. Average: $\\dfrac{18.18+10.53+9.52+7.79}{4} = 11.51\\%$.',
    },
    {
      id: 'g307-t6-q7',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A load-forecasting model has actuals $y = [100, 50, 25]$ and predictions $\\hat{y} = [90, 55, 20]$. What are **MAE** and **RMSE**?',
      options: [
        { id: 'a', text: '$\\text{MAE} = 6.67$, $\\text{RMSE} = 7.07$' },
        { id: 'b', text: '$\\text{MAE} = 7.07$, $\\text{RMSE} = 6.67$' },
        { id: 'c', text: '$\\text{MAE} = 5.00$, $\\text{RMSE} = 7.07$' },
        { id: 'd', text: '$\\text{MAE} = 6.67$, $\\text{RMSE} = 8.66$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Absolute errors: $10, 5, 5$. $\\text{MAE} = \\frac{10+5+5}{3} = 6.67$. Squared errors: $100+25+25=150 \\Rightarrow \\text{RMSE} = \\sqrt{150/3} = \\sqrt{50} \\approx 7.07$.',
    },
    {
      id: 'g307-t6-q8',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'For the same load-forecasting data $y = [100, 50, 25]$ and $\\hat{y} = [90, 55, 20]$, compute **MAPE**.',
      options: [
        { id: 'a', text: '$10.00\\%$' },
        { id: 'b', text: '$13.33\\%$' },
        { id: 'c', text: '$14.09\\%$' },
        { id: 'd', text: '$15.00\\%$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Percentage errors: $\\frac{10}{100}=10\\%$, $\\frac{5}{50}=10\\%$, $\\frac{5}{25}=20\\%$. $$\\text{MAPE} = \\frac{10 + 10 + 20}{3} = 13.33\\%$$',
    },
    {
      id: 'g307-t6-q9',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'Four regression residuals have magnitudes $|y_i - \\hat{y}_i| = [1, 1, 1, 9]$. Compute **MAE** and **RMSE**, noting how the large error affects RMSE.',
      options: [
        { id: 'a', text: '$\\text{MAE} = 3.00$, $\\text{RMSE} = 4.58$' },
        { id: 'b', text: '$\\text{MAE} = 3.00$, $\\text{RMSE} = 3.00$' },
        { id: 'c', text: '$\\text{MAE} = 4.58$, $\\text{RMSE} = 3.00$' },
        { id: 'd', text: '$\\text{MAE} = 2.25$, $\\text{RMSE} = 4.58$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\text{MAE} = \\frac{1+1+1+9}{4} = 3.00$. $\\text{RMSE} = \\sqrt{\\frac{1+1+1+81}{4}} = \\sqrt{21} \\approx 4.58$. Squaring makes RMSE penalize large outlier errors much more heavily than MAE.',
    },
    {
      id: 'g307-t6-q10',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'If every single prediction has an identical absolute error $|y_i - \\hat{y}_i| = 4$ across $n = 10$ samples, what are **MAE** and **RMSE**?',
      options: [
        { id: 'a', text: '$\\text{MAE} = 4$, $\\text{RMSE} = 16$' },
        { id: 'b', text: '$\\text{MAE} = 4$, $\\text{RMSE} = 4$' },
        { id: 'c', text: '$\\text{MAE} = 2$, $\\text{RMSE} = 4$' },
        { id: 'd', text: '$\\text{MAE} = 4$, $\\text{RMSE} = 1.26$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$\\text{MAE} = \\frac{10 \\times 4}{10} = 4$, and $\\text{RMSE} = \\sqrt{\\frac{10 \\times 16}{10}} = \\sqrt{16} = 4$. When all error magnitudes are equal, $\\text{RMSE} = \\text{MAE}$.',
    },
    {
      id: 'g307-t6-q11',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'In a binary **confusion matrix**, what is a **False Positive (FP)** versus a **False Negative (FN)**?',
      options: [
        { id: 'a', text: 'FP: predicted positive when actual is negative; FN: predicted negative when actual is positive' },
        { id: 'b', text: 'FP: predicted negative when actual is positive; FN: predicted positive when actual is negative' },
        { id: 'c', text: 'FP: predicted positive when actual is positive; FN: predicted negative when actual is negative' },
        { id: 'd', text: 'FP: missing ground-truth label; FN: duplicate test-set observation' },
      ],
      correctAnswer: 'a',
      explanation:
        '**FP** occurs when the model predicts positive (Class 1) but the actual class is negative (Class 0). **FN** occurs when the model predicts negative (Class 0) but the actual class is positive (Class 1).',
    },
    {
      id: 'g307-t6-q12',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'A spam filter flags an important legitimate work email as "Spam" (Positive = Spam). Which confusion matrix cell does this error belong to?',
      options: [
        { id: 'a', text: 'True Positive (TP)' },
        { id: 'b', text: 'True Negative (TN)' },
        { id: 'c', text: 'False Positive (FP)' },
        { id: 'd', text: 'False Negative (FN)' },
      ],
      correctAnswer: 'c',
      explanation:
        'The actual class is Non-Spam (Negative), but the model predicted Spam (Positive): this is a **False Positive (FP)**.',
    },
    {
      id: 'g307-t6-q13',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'A medical diagnostic classifier fails to detect glaucoma in a patient who actually has glaucoma (Positive = Glaucoma). Which confusion matrix cell is this?',
      options: [
        { id: 'a', text: 'True Positive (TP)' },
        { id: 'b', text: 'True Negative (TN)' },
        { id: 'c', text: 'False Positive (FP)' },
        { id: 'd', text: 'False Negative (FN)' },
      ],
      correctAnswer: 'd',
      explanation:
        'The actual class is Positive (has glaucoma), while the model predicted Negative (healthy): this is a **False Negative (FN)**.',
    },
    {
      id: 'g307-t6-q14',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'Which formula defines **True Positive Rate (TPR / Recall)** versus **Precision**?',
      options: [
        { id: 'a', text: '$\\text{TPR} = \\dfrac{TP}{TP + FN}$, $\\quad \\text{Precision} = \\dfrac{TP}{TP + FP}$' },
        { id: 'b', text: '$\\text{TPR} = \\dfrac{TP}{TP + FP}$, $\\quad \\text{Precision} = \\dfrac{TP}{TP + FN}$' },
        { id: 'c', text: '$\\text{TPR} = \\dfrac{TN}{TN + FP}$, $\\quad \\text{Precision} = \\dfrac{TP + TN}{N}$' },
        { id: 'd', text: '$\\text{TPR} = \\dfrac{FP}{TP + FP}$, $\\quad \\text{Precision} = \\dfrac{FN}{TP + FN}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Recall (**TPR**) measures the fraction of actual positives caught: $\\dfrac{TP}{FN + TP}$. **Precision** measures the fraction of predicted positives that are truly positive: $\\dfrac{TP}{TP + FP}$.',
    },
    {
      id: 'g307-t6-q15',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'What is the formula for the **F1-score**, and what statistical mean does it represent?',
      options: [
        { id: 'a', text: '$F_1 = \\dfrac{2 \\cdot P \\cdot R}{P + R}$ (harmonic mean)' },
        { id: 'b', text: '$F_1 = \\dfrac{\\text{Precision} + \\text{TPR}}{2}$ (arithmetic mean)' },
        { id: 'c', text: '$F_1 = \\sqrt{\\text{Precision} \\times \\text{TPR}}$ (geometric mean)' },
        { id: 'd', text: '$F_1 = \\dfrac{TP + TN}{TP + TN + FP + FN}$ (overall ratio)' },
      ],
      correctAnswer: 'a',
      explanation:
        'The **F1-score** is the **harmonic mean** of Precision and Recall (TPR): $F_1 = \\dfrac{2 \\times \\text{Precision} \\times \\text{TPR}}{\\text{Precision} + \\text{TPR}}$.',
    },
    {
      id: 'g307-t6-q16',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A binary classifier tested on $100$ samples yields $TP = 40$, $TN = 45$, $FP = 10$, and $FN = 5$. What is its **Classification Accuracy**?',
      options: [
        { id: 'a', text: '$80.0\\%$' },
        { id: 'b', text: '$85.0\\%$' },
        { id: 'c', text: '$88.9\\%$' },
        { id: 'd', text: '$90.0\\%$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$$\\text{Accuracy} = \\frac{TP + TN}{TP + TN + FP + FN} = \\frac{40 + 45}{100} = 0.85 = 85.0\\%$$',
    },
    {
      id: 'g307-t6-q17',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'Using the same confusion matrix ($TP = 40$, $TN = 45$, $FP = 10$, $FN = 5$), compute **Precision** and **Recall (TPR)**.',
      options: [
        { id: 'a', text: '$\\text{Precision} = 0.8000$, $\\text{TPR} = 0.8889$' },
        { id: 'b', text: '$\\text{Precision} = 0.8889$, $\\text{TPR} = 0.8000$' },
        { id: 'c', text: '$\\text{Precision} = 0.8000$, $\\text{TPR} = 0.8500$' },
        { id: 'd', text: '$\\text{Precision} = 0.8182$, $\\text{TPR} = 0.8889$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$\\text{Precision} = \\frac{40}{40 + 10} = 0.8000, \\quad \\text{TPR} = \\frac{40}{40 + 5} = \\frac{40}{45} \\approx 0.8889$$',
    },
    {
      id: 'g307-t6-q18',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'For the classifier with $TP = 40, FP = 10, FN = 5$ ($\\text{Precision} = 0.8000$, $\\text{TPR} = 0.8889$), compute the **F1-score**.',
      options: [
        { id: 'a', text: '$0.8000$' },
        { id: 'b', text: '$0.8421$' },
        { id: 'c', text: '$0.8444$' },
        { id: 'd', text: '$0.8889$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$$F_1 = \\frac{2 \\times 0.8000 \\times 0.8889}{0.8000 + 0.8889} = \\frac{1.4222}{1.6889} \\approx 0.8421$$ (Or directly $\\frac{2TP}{2TP+FP+FN} = \\frac{80}{95} \\approx 0.8421$.)',
    },
    {
      id: 'g307-t6-q19',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A fault-detection model evaluated on $200$ turbines gives $TP = 60$, $TN = 110$, $FP = 15$, and $FN = 15$. Compute **Accuracy**, **Precision**, **TPR**, and **F1-score**.',
      options: [
        { id: 'a', text: 'Acc $= 0.85$, Prec $= 0.80$, TPR $= 0.80$, $F_1 = 0.80$' },
        { id: 'b', text: 'Acc $= 0.80$, Prec $= 0.85$, TPR $= 0.85$, $F_1 = 0.85$' },
        { id: 'c', text: 'Acc $= 0.85$, Prec $= 0.75$, TPR $= 0.80$, $F_1 = 0.77$' },
        { id: 'd', text: 'Acc $= 0.90$, Prec $= 0.80$, TPR $= 0.80$, $F_1 = 0.80$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\text{Acc} = \\frac{60+110}{200} = 0.85$; $\\text{Prec} = \\frac{60}{60+15} = 0.80$; $\\text{TPR} = \\frac{60}{60+15} = 0.80$; $F_1 = \\frac{2(0.8)(0.8)}{1.6} = 0.80$.',
    },
    {
      id: 'g307-t6-q20',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'In a severely imbalanced dataset of $1{,}000$ transactions ($980$ legitimate, $20$ fraud), a naive model predicts "Legitimate" for **every** transaction. What are its **Accuracy** and **TPR (Recall)** for fraud?',
      options: [
        { id: 'a', text: 'Accuracy $= 98.0\\%$, $\\text{TPR} = 0.0\\%$' },
        { id: 'b', text: 'Accuracy $= 98.0\\%$, $\\text{TPR} = 98.0\\%$' },
        { id: 'c', text: 'Accuracy $= 50.0\\%$, $\\text{TPR} = 0.0\\%$' },
        { id: 'd', text: 'Accuracy $= 2.0\\%$, $\\text{TPR} = 100.0\\%$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Here $TP=0, TN=980, FP=0, FN=20$. Accuracy $= 980/1000 = 98.0\\%$, yet Recall $\\text{TPR} = 0/(0+20) = 0.0\\%$. This illustrates why accuracy alone misleads under class imbalance.',
    },
    {
      id: 'g307-t6-q21',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A classifier achieves $\\text{Precision} = 0.75$ and $\\text{TPR} = 0.50$. Compute its **F1-score**.',
      options: [
        { id: 'a', text: '$0.600$' },
        { id: 'b', text: '$0.625$' },
        { id: 'c', text: '$0.650$' },
        { id: 'd', text: '$0.750$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$F_1 = \\frac{2 \\times 0.75 \\times 0.50}{0.75 + 0.50} = \\frac{0.75}{1.25} = 0.600$$',
    },
    {
      id: 'g307-t6-q22',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A classifier achieves $\\text{Precision} = 0.80$ and $\\text{TPR} = 0.60$. Compute its **F1-score**.',
      options: [
        { id: 'a', text: '$0.6857$' },
        { id: 'b', text: '$0.7000$' },
        { id: 'c', text: '$0.7200$' },
        { id: 'd', text: '$0.7429$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$F_1 = \\frac{2 \\times 0.80 \\times 0.60}{0.80 + 0.60} = \\frac{0.96}{1.40} \\approx 0.6857$$',
    },
    {
      id: 'g307-t6-q23',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A quality-inspection classifier evaluated on $100$ parts gives $TP = 36$, $FP = 9$, $FN = 14$, and $TN = 41$. Compute **Accuracy**, **Precision**, and **Recall (TPR)**.',
      options: [
        { id: 'a', text: 'Acc $= 0.77$, Prec $= 0.80$, Recall $= 0.72$' },
        { id: 'b', text: 'Acc $= 0.77$, Prec $= 0.72$, Recall $= 0.80$' },
        { id: 'c', text: 'Acc $= 0.80$, Prec $= 0.80$, Recall $= 0.72$' },
        { id: 'd', text: 'Acc $= 0.77$, Prec $= 0.75$, Recall $= 0.78$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\text{Acc} = \\frac{36+41}{100} = 0.77$; $\\text{Prec} = \\frac{36}{36+9} = \\frac{36}{45} = 0.80$; $\\text{Recall} = \\frac{36}{36+14} = \\frac{36}{50} = 0.72$.',
    },
    {
      id: 'g307-t6-q24',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'For the quality-inspection model ($\\text{Precision} = 0.80$, $\\text{Recall} = 0.72$), what is its **F1-score**?',
      options: [
        { id: 'a', text: '$0.7450$' },
        { id: 'b', text: '$0.7579$' },
        { id: 'c', text: '$0.7600$' },
        { id: 'd', text: '$0.7700$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$$F_1 = \\frac{2 \\times 0.80 \\times 0.72}{0.80 + 0.72} = \\frac{1.152}{1.52} \\approx 0.7579$$',
    },
    {
      id: 'g307-t6-q25',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A binary classifier has $TP = 30$, $\\text{Precision} = 0.60$, and $\\text{Recall} = 0.75$. Determine $FP$ and $FN$.',
      options: [
        { id: 'a', text: '$FP = 20$, $FN = 10$' },
        { id: 'b', text: '$FP = 10$, $FN = 20$' },
        { id: 'c', text: '$FP = 18$, $FN = 12$' },
        { id: 'd', text: '$FP = 15$, $FN = 10$' },
      ],
      correctAnswer: 'a',
      explanation:
        'From $\\text{Prec} = \\frac{30}{30+FP} = 0.60 \\Rightarrow 30+FP = 50 \\Rightarrow FP = 20$. From $\\text{Recall} = \\frac{30}{30+FN} = 0.75 \\Rightarrow 30+FN = 40 \\Rightarrow FN = 10$.',
    },
    {
      id: 'g307-t6-q26',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'If a test set has $100$ total samples, $TP = 30$, $FP = 20$, and $FN = 10$, what are $TN$ and **Classification Accuracy**?',
      options: [
        { id: 'a', text: '$TN = 40$, Accuracy $= 70\\%$' },
        { id: 'b', text: '$TN = 50$, Accuracy $= 80\\%$' },
        { id: 'c', text: '$TN = 40$, Accuracy $= 60\\%$' },
        { id: 'd', text: '$TN = 30$, Accuracy $= 60\\%$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$TN = 100 - (30 + 20 + 10) = 40$. Therefore $\\text{Accuracy} = \\dfrac{30 + 40}{100} = 70\\%$.',
    },
    {
      id: 'g307-t6-q27',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A model predicts $y = [50, 100]$ as $\\hat{y} = [50, 90]$. Compute **MAE** and **RMSE**.',
      options: [
        { id: 'a', text: '$\\text{MAE} = 5.00$, $\\text{RMSE} = 7.07$' },
        { id: 'b', text: '$\\text{MAE} = 7.07$, $\\text{RMSE} = 5.00$' },
        { id: 'c', text: '$\\text{MAE} = 5.00$, $\\text{RMSE} = 5.00$' },
        { id: 'd', text: '$\\text{MAE} = 10.00$, $\\text{RMSE} = 10.00$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Errors: $0$ and $10$. $\\text{MAE} = \\frac{0+10}{2} = 5.00$. $\\text{RMSE} = \\sqrt{\\frac{0^2+10^2}{2}} = \\sqrt{50} \\approx 7.07$.',
    },
    {
      id: 'g307-t6-q28',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'For actuals $y = [50, 100]$ and predictions $\\hat{y} = [50, 90]$, compute **MAPE**.',
      options: [
        { id: 'a', text: '$5.00\\%$' },
        { id: 'b', text: '$7.50\\%$' },
        { id: 'c', text: '$10.00\\%$' },
        { id: 'd', text: '$15.00\\%$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Percentage errors: $\\frac{0}{50}=0\\%$ and $\\frac{10}{100}=10\\%$. $$\\text{MAPE} = \\frac{0\\% + 10\\%}{2} = 5.00\\%$$',
    },
    {
      id: 'g307-t6-q29',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A sensor calibration regressor has $\\sum_{i=1}^{16} (y_i - \\hat{y}_i)^2 = 144$. What is its **RMSE**?',
      options: [
        { id: 'a', text: '$3.00$' },
        { id: 'b', text: '$4.00$' },
        { id: 'c', text: '$9.00$' },
        { id: 'd', text: '$12.00$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$$\\text{RMSE} = \\sqrt{\\frac{144}{16}} = \\sqrt{9} = 3.00$$',
    },
    {
      id: 'g307-t6-q30',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A regression model has $\\text{MAE} = 4.2$ over $n = 25$ test samples. What is the sum of absolute errors $\\sum_{i=1}^{25} |y_i - \\hat{y}_i|$?',
      options: [
        { id: 'a', text: '$84$' },
        { id: 'b', text: '$100$' },
        { id: 'c', text: '$105$' },
        { id: 'd', text: '$125$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Since $\\text{MAE} = \\frac{1}{n}\\sum |y_i - \\hat{y}_i|$, we have $\\sum |y_i - \\hat{y}_i| = 25 \\times 4.2 = 105$.',
    },
    {
      id: 'g307-t6-q31',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'Which mathematical inequality **always** holds between **RMSE** and **MAE** for any finite set of regression predictions?',
      options: [
        { id: 'a', text: '$\\text{RMSE} \\ge \\text{MAE}$' },
        { id: 'b', text: '$\\text{RMSE} \\le \\text{MAE}$' },
        { id: 'c', text: '$\\text{RMSE} = 2 \\times \\text{MAE}$' },
        { id: 'd', text: '$\\text{RMSE} < \\text{MAE}$ whenever outliers exist' },
      ],
      correctAnswer: 'a',
      explanation:
        'By Cauchy-Schwarz / Jensen’s inequality, $\\text{RMSE} \\ge \\text{MAE}$ always holds, with equality only when all error magnitudes $|y_i - \\hat{y}_i|$ are identical.',
    },
    {
      id: 'g307-t6-q32',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'When is **Precision** prioritized over **Recall**, and when is **Recall (TPR)** prioritized over **Precision**?',
      options: [
        { id: 'a', text: 'Precision when FP is costly; Recall when FN is costly' },
        { id: 'b', text: 'Prioritize Precision when FN is costly; prioritize Recall when FP is costly' },
        { id: 'c', text: 'Both metrics ignore FP and FN and depend solely on True Negatives' },
        { id: 'd', text: 'Precision is used only for regression; Recall is used only for clustering' },
      ],
      correctAnswer: 'a',
      explanation:
        'High **Precision** minimizes False Positives ($FP$), whereas high **Recall (TPR)** minimizes False Negatives ($FN$)—crucial in medical screening or critical fault detection.',
    },
    {
      id: 'g307-t6-q33',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'If a binary classifier has $FP = 0$ and $TP = 25$ (with $FN = 5, TN = 70$), what are its **Precision** and **Recall (TPR)**?',
      options: [
        { id: 'a', text: '$\\text{Precision} = 1.0000$, $\\text{TPR} = 0.8333$' },
        { id: 'b', text: '$\\text{Precision} = 0.8333$, $\\text{TPR} = 1.0000$' },
        { id: 'c', text: '$\\text{Precision} = 0.9500$, $\\text{TPR} = 0.8333$' },
        { id: 'd', text: '$\\text{Precision} = 1.0000$, $\\text{TPR} = 0.9500$' },
      ],
      correctAnswer: 'a',
      explanation:
        '$\\text{Precision} = \\frac{25}{25 + 0} = 1.0000$; $\\text{TPR} = \\frac{25}{25 + 5} = \\frac{25}{30} \\approx 0.8333$.',
    },
    {
      id: 'g307-t6-q34',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'A classifier has $F_1 = 0.80$ and $\\text{Precision} = 0.80$. What must its **Recall (TPR)** equal?',
      options: [
        { id: 'a', text: '$0.64$' },
        { id: 'b', text: '$0.75$' },
        { id: 'c', text: '$0.80$' },
        { id: 'd', text: '$1.00$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Solving $0.80 = \\dfrac{2(0.80)R}{0.80 + R}$ gives $0.80 + R = 2R \\Rightarrow R = 0.80$.',
    },
    {
      id: 'g307-t6-q35',
      topicId: 'model-evaluation',
      difficulty: 'calculation',
      question:
        'Compare Model A ($\\text{Prec} = 0.90, \\text{TPR} = 0.10$) and Model B ($\\text{Prec} = 0.50, \\text{TPR} = 0.50$). Which model has the higher **F1-score**?',
      options: [
        { id: 'a', text: 'Model A ($F_1 = 0.50$) beats Model B ($F_1 = 0.18$)' },
        { id: 'b', text: 'Model B ($F_1 = 0.50$) beats Model A ($F_1 = 0.18$)' },
        { id: 'c', text: 'Both tie with $F_1 = 0.50$ because their arithmetic means match' },
        { id: 'd', text: 'Model A ($F_1 = 0.90$) beats Model B ($F_1 = 0.50$)' },
      ],
      correctAnswer: 'b',
      explanation:
        'Model A: $F_1 = \\frac{2(0.9)(0.1)}{0.9+0.1} = 0.18$. Model B: $F_1 = \\frac{2(0.5)(0.5)}{0.5+0.5} = 0.50$. Because $F_1$ is the harmonic mean, it heavily penalizes extreme imbalance between Precision and Recall.',
    },
    {
      id: 'g307-t6-q36',
      topicId: 'model-evaluation',
      difficulty: 'conceptual',
      question:
        'In a binary **confusion matrix** (Figure 6), which two diagonal cells represent **correct** classifications?',
      options: [
        { id: 'a', text: 'True Positive (TP) and True Negative (TN)' },
        { id: 'b', text: 'False Positive (FP) and False Negative (FN)' },
        { id: 'c', text: 'True Positive (TP) and False Positive (FP)' },
        { id: 'd', text: 'True Negative (TN) and False Negative (FN)' },
      ],
      correctAnswer: 'a',
      explanation:
        'The main diagonal holds **TP** (actual Class 1, predicted Class 1) and **TN** (actual Class 0, predicted Class 0)—the exact numerator $TP + TN$ of Classification Accuracy.',
    },
  ],
};
