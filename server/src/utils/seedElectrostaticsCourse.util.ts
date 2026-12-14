import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import Course from '../models/course.model';
import Chapter from '../models/chapter.model';
import Topic from '../models/topic.model';
import MCQ from '../models/mcq.model';
import User from '../models/user.model';
import UserProgress from '../models/userProgress.model';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const TARGET_EMAIL = 'musamusakannike@gmail.com';
const COURSE_SLUG = 'electrostatics-cpe-331-exam-prep';

type Choice = { text: string; isCorrect: boolean };
type Check = { question: string; options: Choice[]; explanation: string };
type BankQuestion = { question: string; options: string[]; answer: string; explanation: string };
type Block = { type: 'text' | 'latex'; content: string };
type TopicSeed = {
  title: string;
  description: string;
  groups: Array<{ title: string; blocks: Block[]; check: Check }>;
  questions: BankQuestion[];
};
type ChapterSeed = {
  title: string;
  description: string;
  capstoneGoal: string;
  topics: TopicSeed[];
};

const text = (content: string): Block => ({ type: 'text', content });
const latex = (content: string): Block => ({ type: 'latex', content });
const check = (question: string, correct: string, wrong: string[], explanation: string): Check => ({
  question,
  options: [correct, ...wrong].map((option, index) => ({ text: option, isCorrect: index === 0 })),
  explanation: `Remember: ${explanation}`,
});
const bank = (question: string, answer: string, wrong: string[], explanation: string): BankQuestion => ({
  question,
  options: [answer, ...wrong],
  answer,
  explanation,
});

const courseChapters: ChapterSeed[] = [
  {
    title: '1. Charges, Coulomb’s Law, and Electric Fields',
    description: 'Build the coordinate-vector skills needed to calculate electrostatic force and electric field from one or many point charges.',
    capstoneGoal: 'Solve point-charge force and field questions in the style of CPE 331 exams, showing vectors, directions, superposition, and units.',
    topics: [
      {
        title: 'Charge, distance vectors, and Coulomb’s law',
        description: 'Use charge signs and position vectors to find the force between two point charges.',
        groups: [
          {
            title: 'Start with charge and direction',
            blocks: [
              text(String.raw`**Electric charge** is measured in coulombs (C). Two rules decide every direction in this topic:

| Charges | What the force does |
| --- | --- |
| Like (+ + or − −) | **Repel**: push apart |
| Unlike (+ −) | **Attract**: pull together |`),
              text(String.raw`**Coulomb's law** gives the force between two small, stationary point charges. The one tricky part is the direction vector, so always build it **from the source charge to the charge feeling the force**.`),
              latex(String.raw`\mathbf F_{21}=k\,\frac{Q_1Q_2}{\lVert\mathbf R_{21}\rVert^{3}}\,\mathbf R_{21},\qquad \mathbf R_{21}=\mathbf r_1-\mathbf r_2,\qquad k=\frac{1}{4\pi\varepsilon_0}\approx 8.99\times10^{9}\ \mathrm{N\,m^2/C^2}`),
              text(String.raw`| Symbol | Meaning |
| --- | --- |
| $\mathbf F_{21}$ | force **on** charge 1 **due to** charge 2 (N) |
| $\mathbf R_{21}$ | vector pointing from charge 2 to charge 1 (m) |
| $\lVert\mathbf R_{21}\rVert$ | ordinary 3-D distance between them (m) |
| $Q_1,\ Q_2$ | the two charges, **with their signs** (C) |`),
              text(String.raw`**Sign tip:** keep the sign of each charge in the formula. A negative product $Q_1Q_2$ reverses the direction of the force, which is exactly what attraction means.`),
            ],
            check: check('Charges Q₁ and Q₂ are both positive. What direction does the force on Q₁ point?', 'Away from Q₂', ['Toward Q₂', 'Always in the +x direction', 'It has no direction'], 'like charges repel, so the force points away from the other positive charge.'),
          },
          {
            title: 'Worked class-note problem: calculate R₂₁ and F₂₁',
            blocks: [
              text(String.raw`**Question.** Find the position vector $\mathbf R_{21}$ and the force $\mathbf F_{21}$ on $Q_1$ due to $Q_2$.`),
              text(String.raw`| Given | Value |
| --- | --- |
| $Q_1$ at $M(2,\,1,\,6)$ m | $6.0\times10^{-7}$ C |
| $Q_2$ at $N(2,\,2,\,2)$ m | $3.0\times10^{-7}$ C |`),
              text(String.raw`**Step 1: build the direction vector.** Subtract the source position (charge 2) from the position of the charge feeling the force (charge 1).`),
              latex(String.raw`\mathbf R_{21}=\mathbf r_1-\mathbf r_2=(2-2,\ 1-2,\ 6-2)=(0,\,-1,\,4)\ \mathrm m`),
              text(String.raw`**Step 2: find its length.**`),
              latex(String.raw`\lVert\mathbf R_{21}\rVert=\sqrt{0^2+(-1)^2+4^2}=\sqrt{17}\approx 4.123\ \mathrm m`),
              text(String.raw`**Step 3: compute the scalar coefficient** $kQ_1Q_2/\lVert\mathbf R_{21}\rVert^3$.`),
              latex(String.raw`\frac{(8.99\times10^{9})(6.0\times10^{-7})(3.0\times10^{-7})}{(4.123)^3}\approx 2.309\times10^{-5}\ \mathrm{N/m}`),
              text(String.raw`**Step 4: multiply the coefficient by the direction vector.**`),
              latex(String.raw`\boxed{\mathbf F_{21}=\left(0\,\mathbf i-2.309\times10^{-5}\,\mathbf j+9.236\times10^{-5}\,\mathbf k\right)\ \mathrm N}`),
              text(String.raw`**Sanity check:** both charges are positive, so the force on $Q_1$ must point **away** from $Q_2$. The vector $(0,-1,4)$ does exactly that.`),
            ],
            check: check('For the worked problem, what is the magnitude of R₂₁?', '√17 m (about 4.12 m)', ['17 m', '5 m', '√15 m'], 'subtract the coordinates first, then take √(0² + (−1)² + 4²).'),
          },
        ],
        questions: [
          bank('For Q₁ at (2,1,6) and Q₂ at (2,2,2), which vector points from Q₂ to Q₁?', '(0, −1, 4) m', ['(0, 1, −4) m', '(2, 2, 2) m', '(0, −1, 4) N'], 'R₂₁ = r₁ − r₂, so subtract Q₂ coordinates from Q₁ coordinates.'),
          bank('Two positive charges are separated by 0.50 m. If the distance is doubled while the charges stay the same, what happens to the force magnitude?', 'It becomes one quarter as large', ['It doubles', 'It becomes four times as large', 'It does not change'], 'Coulomb force varies as 1/R², so doubling R divides the force by four.'),
          bank('Which quantity must be in metres when using Coulomb’s law in SI units?', 'The separation distance', ['The charge', 'The permittivity', 'The force'], 'SI Coulomb calculations use distance in metres, charge in coulombs, and force in newtons.'),
        ],
      },
      {
        title: 'Superposition: combine forces and electric fields',
        description: 'Add the vector contribution from each source charge to get the total force or field.',
        groups: [
          {
            title: 'Add vectors, not just magnitudes',
            blocks: [
              text(String.raw`With several charges, find each force or field **separately** at the same point, then add them as **vectors**. This rule is called **superposition**.`),
              latex(String.raw`\mathbf F_{\text{total}}=\sum_i \mathbf F_i,\qquad \mathbf E(\mathbf r)=k\sum_i Q_i\,\frac{\mathbf r-\mathbf r_i}{\lVert\mathbf r-\mathbf r_i\rVert^{3}}`),
              text(String.raw`**Add components, not magnitudes.** Add all $x$-components together, all $y$-components together and all $z$-components together. Only add magnitudes directly when every contribution points the same way.`),
              text(String.raw`**Electric field** is the force per unit positive test charge, $\mathbf E=\mathbf F/Q_t$. Its unit is N/C, which equals V/m.`),
              text(String.raw`| Source charge | Field direction |
| --- | --- |
| Positive | points **away** from the charge |
| Negative | points **toward** the charge |`),
            ],
            check: check('Two equal electric-field contributions point in opposite directions. What is their vector sum?', 'Zero', ['Twice either field', 'The larger field', 'Always toward the positive charge'], 'equal and opposite vectors cancel.'),
          },
          {
            title: 'Worked class-note problems: force and field from several charges',
            blocks: [
              text(String.raw`**Force question.** Three charges sit in space. Find $\mathbf F_{21}$, $\mathbf F_{31}$ and the total force on $q_1$.`),
              text(String.raw`| Charge | Value | Position (m) |
| --- | --- | --- |
| $q_1$ | $3.0\times10^{-5}$ C | $(1,\,-3,\,3)$ |
| $q_2$ | $4.5\times10^{-5}$ C | $(2,\,5,\,4)$ |
| $q_3$ | $6.0\times10^{-5}$ C | $(3,\,3,\,6)$ |`),
              text(String.raw`**Step 1: direction vectors** from $q_1$ to each source. The notes use $\mathbf R_{1i}$ for the separation between $q_1$ and $q_i$, with the force formula $\mathbf F_{i1}=kq_1q_i\mathbf R_{1i}/\lVert\mathbf R_{1i}\rVert^{3}$.`),
              text(String.raw`| Vector | Components (m) | Length (m) |
| --- | --- | --- |
| $\mathbf R_{12}$ | $(-1,\,-8,\,-1)$ | $\sqrt{66}$ |
| $\mathbf R_{13}$ | $(-2,\,-6,\,-3)$ | $7$ |`),
              text(String.raw`**Step 2: evaluate each force.**`),
              text(String.raw`| Force on $q_1$ | Components (N) |
| --- | --- |
| $\mathbf F_{21}$ | $(-0.0226,\ -0.181,\ -0.0226)$ |
| $\mathbf F_{31}$ | $(-0.0943,\ -0.283,\ -0.141)$ |`),
              text(String.raw`**Step 3: add the components.**`),
              latex(String.raw`\mathbf F_{\text{total}}=\mathbf F_{21}+\mathbf F_{31}\approx(-0.117,\ -0.464,\ -0.164)\ \mathrm N,\qquad \lVert\mathbf F_{\text{total}}\rVert\approx 0.506\ \mathrm N`),
              text(String.raw`**Field question.** The same three charges create a field at $P=(4,\,4,\,2)$ m. Find $\mathbf E(P)$.`),
              text(String.raw`**Step 1: displacements** from each charge to $P$, written as $\mathbf P-\mathbf r_i$.`),
              text(String.raw`| Source | $\mathbf P-\mathbf r_i$ (m) | Length (m) |
| --- | --- | --- |
| $q_1$ | $(3,\,7,\,-1)$ | $\sqrt{59}$ |
| $q_2$ | $(2,\,-1,\,-2)$ | $3$ |
| $q_3$ | $(1,\,1,\,-4)$ | $\sqrt{18}$ |`),
              text(String.raw`**Step 2: compute each** $\mathbf E_i=kq_i(\mathbf P-\mathbf r_i)/\lVert\mathbf P-\mathbf r_i\rVert^{3}$ **and add the three vectors.**`),
              latex(String.raw`\boxed{\mathbf E(P)\approx\left(3.88\times10^{4},\ -3.75\times10^{3},\ -5.88\times10^{4}\right)\ \mathrm{V/m}}`),
            ],
            check: check('When finding the net force on q₁ from q₂ and q₃, which vectors do you add?', 'F₂₁ + F₃₁', ['The positions r₂ + r₃', 'The two force magnitudes only', 'q₂ + q₃ without directions'], 'superposition adds the individual force vectors acting on the same charge.'),
          },
          {
            title: 'Worked class-note problem: field of one point charge',
            blocks: [
              text(String.raw`**Question.** A point charge $Q=4\times10^{-12}$ C sits at $M(2,\,0,\,1)$ m. Find the electric field at $N(1,\,2,\,3)$ m.`),
              text(String.raw`**Step 1: direction vector from the charge to the field point.**`),
              latex(String.raw`\mathbf R=N-M=(1-2,\ 2-0,\ 3-1)=(-1,\,2,\,2)\ \mathrm m,\qquad \lVert\mathbf R\rVert=\sqrt{1+4+4}=3\ \mathrm m`),
              text(String.raw`**Step 2: apply the point-charge field formula.**`),
              latex(String.raw`\mathbf E=kQ\,\frac{\mathbf R}{\lVert\mathbf R\rVert^{3}}=\frac{(8.99\times10^{9})(4\times10^{-12})}{27}\left(-\mathbf a_x+2\mathbf a_y+2\mathbf a_z\right)`),
              latex(String.raw`\boxed{\mathbf E\approx\left(-1.33\,\mathbf a_x+2.66\,\mathbf a_y+2.66\,\mathbf a_z\right)\times10^{-3}\ \mathrm{V/m}}`),
              text(String.raw`**Why is the x-component negative?** The observation point has $x=1$, one metre *behind* the charge at $x=2$. A positive charge pushes the field away from itself, so the field points toward $-x$ there.`),
            ],
            check: check('In the field example, why is the x component negative?', 'The field point has a smaller x-coordinate than the positive source charge', ['The charge is negative', 'The distance is negative', 'Electric fields never point along x'], 'for a positive charge the field follows R from source to observation point; here Rx = 1−2 = −1.'),
          },
        ],
        questions: [
          bank('What is the electric field at the observation point equal to by definition?', 'Force on a small positive test charge divided by that test charge', ['Charge divided by force', 'Force multiplied by distance', 'Potential divided by charge'], 'E = F/Qₜ, in N/C or V/m.'),
          bank('For the three-charge field problem at P=(4,4,2), what is the displacement from q₂ at (2,5,4) to P?', '(2, −1, −2) m', ['(−2, 1, 2) m', '(4, 4, 2) m', '(2, 5, 4) m'], 'Subtract the source position from the observation point: P−r₂.'),
          bank('Why do you calculate x, y, and z components before finding a net field magnitude?', 'Because the contributions have different directions and must be added as vectors', ['Because Coulomb’s constant has three values', 'Because distance is always a vector', 'Because fields cannot be measured in N/C'], 'vector components preserve direction during superposition.'),
        ],
      },
    ],
  },
  {
    title: '2. Gauss’s Law, Flux, and Charge Distributions',
    description: 'Understand electric flux, charge density, Gauss’s law, divergence, and the field of a line charge.',
    capstoneGoal: 'Choose and apply Gauss’s law or the divergence theorem for closed surfaces and charge distributions.',
    topics: [
      {
        title: 'Electric flux and Gauss’s law',
        description: 'Relate electric flux through a closed surface to the charge inside it.',
        groups: [
          {
            title: 'Flux measures field through a surface',
            blocks: [
              text(String.raw`**Electric flux** counts how much electric field passes through a surface. For a tiny flat patch:`),
              latex(String.raw`d\Psi=\mathbf E\cdot d\mathbf S=E\,dS\cos\theta`),
              text(String.raw`| Field relative to the patch | Flux |
| --- | --- |
| Pointing outward | positive |
| Parallel to the surface | **zero** ($\cos 90^\circ=0$) |
| Pointing inward | negative |

For a closed surface the area vector $d\mathbf S$ always points **outward**.`),
              text(String.raw`**Gauss's law** says the total flux out of a closed surface equals the charge **inside** it:`),
              latex(String.raw`\oint_S\mathbf E\cdot d\mathbf S=\frac{Q_{\text{enc}}}{\varepsilon_0},\qquad \mathbf D=\varepsilon_0\mathbf E,\qquad \oint_S\mathbf D\cdot d\mathbf S=Q_{\text{enc}}`),
              text(String.raw`**Proof sketch with solid angle.** For a point charge $Q$, the field is $\mathbf E=\dfrac{Q}{4\pi\varepsilon_0R^2}\mathbf a_R$. A small patch subtends the solid angle $d\Omega = dS\cos\theta/R^2$ at the charge, so $d\Psi_E=\mathbf E\cdot d\mathbf S=\dfrac{Q}{4\pi\varepsilon_0}\,d\Omega$. A closed surface around the charge subtends the full $4\pi$, which gives the result.`),
              latex(String.raw`d\Omega=\frac{dS\cos\theta}{R^2},\qquad d\Psi_E=\frac{Q}{4\pi\varepsilon_0}\,d\Omega,\qquad \oint_S d\Omega=4\pi\;\Longrightarrow\;\oint_S\mathbf E\cdot d\mathbf S=\frac{Q_{\text{enc}}}{\varepsilon_0}`),
              text(String.raw`**Only enclosed charge counts.** Charges outside the surface can change the field on it, but their net contribution to the closed-surface flux is zero.`),
            ],
            check: check('A uniform field is parallel to a flat surface patch. What flux crosses that patch?', 'Zero', ['E times the area', 'E divided by the area', 'Infinite flux'], 'the angle between E and the outward normal is 90°, so cos 90° = 0.'),
          },
          {
            title: 'Worked class-note problem: flux through a rectangular box',
            blocks: [
              text(String.raw`**Question.** For $\mathbf D=x^2\mathbf a_x+2y\,\mathbf a_y+3z^2\mathbf a_z\ \mathrm{C/m^2}$, find the outward flux through the box $0\le x\le1,\ 0\le y\le2,\ 0\le z\le3$.

**Strategy:** use the divergence theorem to swap the six-face surface integral for one volume integral.`),
              text(String.raw`**Step 1: divergence.** Differentiate each component with respect to its own coordinate.`),
              latex(String.raw`\nabla\cdot\mathbf D=\frac{\partial(x^2)}{\partial x}+\frac{\partial(2y)}{\partial y}+\frac{\partial(3z^2)}{\partial z}=2x+2+6z`),
              text(String.raw`**Step 2: integrate over the box**, one variable at a time.`),
              latex(String.raw`\Psi=\int_0^1\!\!\int_0^2\!\!\int_0^3(2x+2+6z)\,dz\,dy\,dx`),
              text(String.raw`| After integrating | Result |
| --- | --- |
| over $z$ (0 to 3) | $6x+33$ |
| over $y$ (0 to 2) | $12x+66$ |
| over $x$ (0 to 1) | $72$ |`),
              latex(String.raw`\boxed{\Psi=Q_{\text{enc}}=72\ \mathrm C}`),
            ],
            check: check('What is the divergence of D in the box problem?', '2x + 2 + 6z', ['x² + 2y + 3z²', '2x + 2y + 6z', '2 + 6z'], 'take the derivative of each component with respect to its own coordinate.'),
          },
          {
            title: 'Worked class-note problem: flux through a cylinder',
            blocks: [
              text(String.raw`**Question.** For $\mathbf D=x^2\mathbf a_x-y^2\mathbf a_y-z\,\mathbf a_z$, find the outward flux through the closed cylinder $x^2+y^2\le4,\ 0\le z\le1$.`),
              text(String.raw`**Step 1: divergence.**`),
              latex(String.raw`\nabla\cdot\mathbf D=\frac{\partial x^2}{\partial x}+\frac{\partial(-y^2)}{\partial y}+\frac{\partial(-z)}{\partial z}=2x-2y-1`),
              text(String.raw`**Step 2: use symmetry.** The disk is centred on the $z$-axis. For every point with a positive $x$ there is a matching point with a negative $x$, so the $2x$ term integrates to zero. The $-2y$ term cancels the same way. Only the constant $-1$ survives.`),
              text(String.raw`**Step 3: integrate the constant** over the cylinder volume (area of the disk times its height).`),
              latex(String.raw`\oint_S\mathbf D\cdot d\mathbf S=\iiint_V(\nabla\cdot\mathbf D)\,dV=-(\pi\cdot2^2)(1)=\boxed{-4\pi\ \mathrm C\approx-12.57\ \mathrm C}`),
              text(String.raw`**Meaning of the sign:** a negative flux means the net flux is **inward**, so the enclosed charge is negative.`),
            ],
            check: check('Why do the 2x and −2y terms contribute zero over the centered cylinder?', 'Each odd term cancels across the symmetric disk', ['The cylinder has no top surface', 'The divergence theorem removes all x and y terms automatically', 'x and y are constant'], 'for every point with x, there is a matching point with −x, and likewise for y.'),
          },
        ],
        questions: [
          bank('A closed surface encloses +3 nC and −1 nC. What is ∮D·dS?', '+2 nC', ['+4 nC', '−2 nC', '0 nC'], 'Gauss’s law for D says the total outward flux equals the net enclosed charge.'),
          bank('For D = x² ax + 2y ay + 3z² az, what is ∇·D?', '2x + 2 + 6z', ['x² + 2y + 3z²', '2x + 2y + 6z', '2x + 2 + 3z'], 'Divergence differentiates each component along its matching coordinate.'),
          bank('The flux through the class-note cylinder is −4π C. What does the negative sign mean?', 'Net flux is inward rather than outward', ['The cylinder has negative radius', 'The enclosed charge magnitude is negative by definition', 'The field is zero'], 'positive flux is outward; negative net flux means more field enters than leaves.'),
        ],
      },
      {
        title: 'Charge density and electric field of a line charge',
        description: 'Convert line, surface, and volume charge density into charge and integrate the field of a charged line.',
        groups: [
          {
            title: 'Choose the density that matches the shape',
            blocks: [
              text(String.raw`Charge can be spread along a line, over an area, or through a volume. Pick the density that matches the shape:

| Shape | Density | Unit | Small piece of charge |
| --- | --- | --- | --- |
| Line (wire) | $\rho_L$ | C/m | $dQ=\rho_L\,dl$ |
| Surface (sheet) | $\rho_S$ | C/m² | $dQ=\rho_S\,dS$ |
| Volume (blob) | $\rho_V$ | C/m³ | $dQ=\rho_V\,dV$ |`),
              latex(String.raw`Q=\int_L\rho_L\,dl=\int_S\rho_S\,dS=\int_V\rho_V\,dV`),
              text(String.raw`**Field of an extended charge: the recipe.**

**1.** Cut the charge into tiny pieces $dQ$.

**2.** Write the Coulomb field $d\mathbf E$ of one piece.

**3.** Integrate every component. Symmetry often cancels some of them, which saves work.`),
            ],
            check: check('A charge is spread over a thin wire. Which density and differential charge should you use?', 'Line density ρL and dQ = ρL dl', ['Surface density ρS and dQ = ρS dS', 'Volume density ρV and dQ = ρV dV', 'Only total charge; no density'], 'a wire is one-dimensional, so use charge per unit length.'),
          },
          {
            title: 'Derivation: infinite straight line charge',
            blocks: [
              text(String.raw`**Route 1: Gauss's law (infinite line).** For an infinitely long line with uniform $\rho_L$, symmetry forces the field to point radially. Use a cylindrical Gaussian surface of radius $\rho$ and length $L$. The field is constant on the curved side and perpendicular to it, and the end caps carry **zero** flux.`),
              latex(String.raw`E\,(2\pi\rho L)=\frac{\rho_L L}{\varepsilon_0}\quad\Longrightarrow\quad\boxed{\mathbf E=\frac{\rho_L}{2\pi\varepsilon_0\,\rho}\,\mathbf a_\rho}`),
              text(String.raw`**Route 2: integrate a finite line.** At a point a perpendicular distance $d$ from a segment whose end angles are $\theta_1$ and $\theta_2$, the field components are:`),
              latex(String.raw`E_x=\frac{\rho_L(\sin\theta_2-\sin\theta_1)}{4\pi\varepsilon_0\,d},\qquad E_z=\frac{\rho_L(\cos\theta_2-\cos\theta_1)}{4\pi\varepsilon_0\,d}`),
              text(String.raw`**Infinite-line limit:** let the end angles approach $\theta_1\to-90^\circ$ and $\theta_2\to+90^\circ$. The $z$-component cancels, $E_x=\rho_L/(2\pi\varepsilon_0 d)$, and both routes agree.

**Pattern to remember:** the field of a line charge falls off as $1/\rho$. Double the distance and the field halves.`),
            ],
            check: check('For an infinite line charge, how does field magnitude change when the distance ρ doubles?', 'It becomes half as large', ['It becomes one quarter as large', 'It doubles', 'It stays the same'], 'the line-charge field varies as 1/ρ.'),
          },
        ],
        questions: [
          bank('A 2 m wire has uniform ρL = 3 μC/m. What total charge does it carry?', '6 μC', ['1.5 μC', '5 μC', '6 C'], 'Q = ρL L = (3 μC/m)(2 m) = 6 μC.'),
          bank('For a positive infinite line charge, which direction does E point?', 'Radially away from the line', ['Along the line', 'Toward the line', 'In a circle around the line'], 'cylindrical symmetry leaves only a radial field component.'),
          bank('At what distance does the finite-line result reduce to the infinite-line result?', 'When the line endpoints approach negative and positive infinity', ['When the observation point is on the line', 'When ρL is zero', 'When the line is only one metre long'], 'the end angles approach −π/2 and +π/2.'),
        ],
      },
    ],
  },
  {
    title: '3. Work, Electric Potential, and Dipoles',
    description: 'Calculate work and voltage from electric fields, then use potential to find electric field and understand dipole potential.',
    capstoneGoal: 'Solve work, line-integral, multi-charge potential, and dipole questions with correct signs and coordinate steps.',
    topics: [
      {
        title: 'Work and line integrals in an electric field',
        description: 'Parameterize a path and integrate E·dl to calculate work or potential difference.',
        groups: [
          {
            title: 'The path tells you which field components count',
            blocks: [
              text(String.raw`A tiny displacement in Cartesian coordinates is $d\mathbf l=dx\,\mathbf a_x+dy\,\mathbf a_y+dz\,\mathbf a_z$. The dot product $\mathbf E\cdot d\mathbf l$ keeps only the part of the field **along the direction of motion**.`),
              latex(String.raw`V_B-V_A=-\int_A^B\mathbf E\cdot d\mathbf l,\qquad W_{\text{field}}=Q\int_A^B\mathbf E\cdot d\mathbf l,\qquad W_{\text{ext}}=-Q\int_A^B\mathbf E\cdot d\mathbf l`),
              text(String.raw`| Quantity | Who does the work | Sign convention |
| --- | --- | --- |
| $W_{\text{field}}$ | the electric field | positive when the charge moves with the field |
| $W_{\text{ext}}$ | an outside agent moving $Q$ against the field | exactly the opposite sign |`),
              text(String.raw`**Exam method for any path:**

**1.** Write $x,\ y,\ z$ in terms of one parameter.

**2.** Find $dx,\ dy,\ dz$.

**3.** Substitute into $\mathbf E\cdot d\mathbf l$.

**4.** Integrate between the endpoint values.

An electrostatic field is path-independent, but still follow the path the question states.`),
            ],
            check: check('If a charge moves only along x, which displacement element is nonzero?', 'dx ax', ['dy ay', 'dz az', 'All three are zero'], 'a path that changes only x has dl = dx ax.'),
          },
          {
            title: 'Worked class-note problems: straight and curved paths',
            blocks: [
              text(String.raw`**Problem 1 (straight line in a radial-looking field).** $\mathbf E=x\,\mathbf a_x+y\,\mathbf a_y+z\,\mathbf a_z$ V/m. Move $Q=3$ C from $A(1,2,3)$ to $B(2,4,5)$.`),
              text(String.raw`Integrate each component between its own endpoints:

| Component | Integral | Value |
| --- | --- | --- |
| $x$ | $\int_1^2 x\,dx$ | $1.5$ |
| $y$ | $\int_2^4 y\,dy$ | $6$ |
| $z$ | $\int_3^5 z\,dz$ | $8$ |`),
              latex(String.raw`\int_A^B\mathbf E\cdot d\mathbf l=1.5+6+8=15.5\ \mathrm V,\qquad \boxed{W_{\text{ext}}=-Q\int\mathbf E\cdot d\mathbf l=-3(15.5)=-46.5\ \mathrm J}`),
              text(String.raw`The negative sign means the **field** supplies the energy for this motion.`),
              text(String.raw`**Problem 2 (straight path).** $\mathbf E=y\,\mathbf a_x+x\,\mathbf a_y+2y\,\mathbf a_z$, $Q=2$ C, from $A(1,0,3)$ to $B(2,1,3)$.

Parametrise: $x=1+t,\ y=t,\ z=3$ for $0\le t\le1$. Then $d\mathbf l=(\mathbf a_x+\mathbf a_y)\,dt$ and $dz=0$, so the $z$-component of the field contributes nothing.`),
              latex(String.raw`\mathbf E\cdot d\mathbf l=(y+x)\,dt=(1+2t)\,dt\;\Rightarrow\;\int_0^1(1+2t)\,dt=2\ \mathrm V,\qquad \boxed{W_{\text{ext}}=-2(2)=-4\ \mathrm J}`),
              text(String.raw`**Problem 3 (curved path).** $\mathbf E=2y\,\mathbf a_x$, $Q=2$ C, from $A(1,2,3)$ to $B(2,3,5)$ along $y=x+1,\ z=2y-1$.

Only $dx$ pairs with the $x$-field, so $\mathbf E\cdot d\mathbf l=2y\,dx=2(x+1)\,dx$.`),
              latex(String.raw`\int_1^2 2(x+1)\,dx=\Big[x^2+2x\Big]_1^2=5\ \mathrm V,\qquad \boxed{W_{\text{ext}}=-2(5)=-10\ \mathrm J}`),
            ],
            check: check('In Question 2, why does the z-component of E make no contribution?', 'The path has dz = 0', ['The z-component of E is zero', 'The charge is positive', 'The path is straight'], 'the path stays at z=3, so there is no displacement in z.'),
          },
        ],
        questions: [
          bank('For the note’s field E=x ax+y ay+z az and Q=3 C moving A(1,2,3) to B(2,4,5), what is the external work?', '−46.5 J', ['+46.5 J', '−15.5 J', '+15.5 J'], 'The three line integrals are 1.5+6+8=15.5 V. Wext=−Q∫E·dl=−3(15.5)=−46.5 J.'),
          bank('For E=2y ax and a path changing only x, what is E·dl?', '2y dx', ['2y dy', '2y dz', '0 in every case'], 'the dot product keeps the x field because dl=dx ax.'),
          bank('What is Wext when Q=2 C and ∫Aᴮ E·dl = 5 V?', '−10 J', ['+10 J', '−2.5 J', '+2.5 J'], 'external work against the field is −Q times the field line integral.'),
        ],
      },
      {
        title: 'Electric potential from point charges and charge distributions',
        description: 'Calculate scalar potential by adding the contribution from each source charge.',
        groups: [
          {
            title: 'Potential is a scalar, so add signed contributions',
            blocks: [
              text(String.raw`**Electric potential** $V$ is potential energy per unit charge, measured in volts (J/C). For a point charge, with zero potential at infinity:`),
              latex(String.raw`V=\frac{kQ}{R},\qquad V(\mathbf r)=k\sum_i\frac{Q_i}{\lVert\mathbf r-\mathbf r_i\rVert},\qquad V_{\text{line}}=k\int_L\frac{\rho_L\,dl}{R}`),
              text(String.raw`**Potential is a scalar**, so it has no direction. Just add signed numbers:

| Do | Don't |
| --- | --- |
| keep the sign of each $Q$ | replace a negative charge by its magnitude |
| use positive distances $R$ | make a distance negative |`),
              text(String.raw`Extended charges work the same way: integrate $k\rho_S\,dS/R$ for a surface or $k\rho_V\,dV/R$ for a volume.`),
            ],
            check: check('When adding point-charge potentials, what should you do with a negative source charge?', 'Keep its negative sign in kQ/R', ['Replace it with its magnitude', 'Make the distance negative', 'Ignore its contribution'], 'potential is a signed scalar, and a negative charge contributes negative potential.'),
          },
          {
            title: 'Worked class-note problem: potential of three charges',
            blocks: [
              text(String.raw`**Question.** Find $V$ at $P=(2,\,2.5,\,5)$ m, with zero potential at infinity.`),
              text(String.raw`| Charge | Value | Position (m) | Distance to $P$ |
| --- | --- | --- | --- |
| $q_1$ | $-1.5\ \mu\mathrm C$ | $(1.2,\,1.5,\,2)$ | $R_1=\sqrt{0.8^2+1^2+3^2}=3.262$ m |
| $q_2$ | $+32\ \mu\mathrm C$ | $(-1.4,\,-1.5,\,2.5)$ | $R_2=\sqrt{3.4^2+4^2+2.5^2}=5.815$ m |
| $q_3$ | $+4.5\ \mu\mathrm C$ | $(-1.6,\,-2.5,\,-2.8)$ | $R_3=\sqrt{3.6^2+5^2+7.8^2}=9.940$ m |`),
              text(String.raw`**Add the three signed contributions.**`),
              latex(String.raw`V=k\left[\frac{-1.5\times10^{-6}}{3.262}+\frac{32\times10^{-6}}{5.815}+\frac{4.5\times10^{-6}}{9.940}\right]\quad(k=8.99\times10^{9})`),
              latex(String.raw`\boxed{V(P)\approx4.94\times10^{4}\ \mathrm V}`),
              text(String.raw`**Does it make sense?** The big positive $32\ \mu$C charge is fairly close, so it dominates. The $-1.5\ \mu$C charge only pulls the total down slightly.`),
            ],
            check: check('Why is the −1.5 μC charge subtracted in the potential sum?', 'Its contribution kQ/R is negative', ['Its distance is negative', 'Potential is always negative', 'It is farther than the other charges'], 'the sign comes from Q; distance remains a positive length.'),
          },
        ],
        questions: [
          bank('A +2 μC point charge is 0.30 m from P. What is its potential contribution using k=9×10⁹?', '+60 kV', ['+6 kV', '−60 kV', '+540 kV'], 'V=kQ/R=(9×10⁹)(2×10⁻⁶)/0.30=6×10⁴ V.'),
          bank('Two equal and opposite charges are equally far from P. What is their combined potential at P?', 'Zero', ['Twice the positive potential', 'Twice the negative potential', 'Infinite'], 'their scalar contributions have equal magnitude and opposite sign.'),
          bank('What is the SI unit of electric potential?', 'Volt (J/C)', ['N/C', 'C/m²', 'J·C'], 'potential is energy per unit charge.'),
        ],
      },
      {
        title: 'Electric dipoles and potential gradients',
        description: 'Use dipole moment to find distant potential and use E = −∇V to recover the electric field.',
        groups: [
          {
            title: 'A dipole has equal opposite charges',
            blocks: [
              text(String.raw`An **electric dipole** is a pair $+Q$ and $-Q$ separated by a small distance $d$. Its **dipole moment** points from the negative to the positive charge and has magnitude $p=Qd$ (unit: C·m).`),
              text(String.raw`Far from the pair ($r\gg d$) the potential depends on how well the dipole lines up with the direction to the observation point, measured by the angle $\theta$ from the dipole axis.`),
              latex(String.raw`V_{\text{dipole}}=\frac{\mathbf p\cdot\mathbf a_r}{4\pi\varepsilon_0\,r^2}=\frac{p\cos\theta}{4\pi\varepsilon_0\,r^2},\qquad \mathbf E=-\nabla V`),
              text(String.raw`To get the field in spherical coordinates, use the spherical gradient:`),
              latex(String.raw`\nabla V=\frac{\partial V}{\partial r}\mathbf a_r+\frac1r\frac{\partial V}{\partial\theta}\mathbf a_\theta+\frac{1}{r\sin\theta}\frac{\partial V}{\partial\phi}\mathbf a_\phi`),
              text(String.raw`**Two reminders:** if $V$ does not depend on $\phi$, the $\mathbf a_\phi$ component is zero. And differentiate angles in **radians**.`),
            ],
            check: check('A dipole moment points along +z. At a point on the +z axis, what is θ?', '0°', ['90°', '180°', '45°'], 'θ is measured from the +z axis, so the same direction has θ=0°.'),
          },
          {
            title: 'Worked class-note problem: voltage and field of an axial dipole',
            blocks: [
              text(String.raw`**Question.** A dipole $\mathbf p=6.5\,\mathbf a_z\ \mathrm{nC\cdot m}$ sits at the origin. Find $V$ and $\mathbf E$ at $r=2$ m, $\theta=30^\circ$, $\phi=0^\circ$.`),
              text(String.raw`**Step 1: prepare the numbers.** $\cos30^\circ=\sqrt3/2$, so $p\cos\theta=5.629\times10^{-9}\ \mathrm{C\cdot m}$.`),
              text(String.raw`**Step 2: potential.**`),
              latex(String.raw`V=\frac{k\,p\cos\theta}{r^2}=\frac{(8.99\times10^{9})(5.629\times10^{-9})}{4}\approx\boxed{12.65\ \mathrm V}`),
              text(String.raw`**Step 3: field.** Use $\mathbf E=-\nabla V$ and differentiate $V=kp\cos\theta/r^2$ in each direction:`),
              latex(String.raw`E_r=\frac{2kp\cos\theta}{r^3},\qquad E_\theta=\frac{kp\sin\theta}{r^3},\qquad E_\phi=0`),
              latex(String.raw`\boxed{\mathbf E\approx12.65\,\mathbf a_r+3.65\,\mathbf a_\theta\ \mathrm{V/m}}`),
              text(String.raw`**Sign check:** $V$ falls as $r$ grows, so $-\partial V/\partial r$ must be positive. That matches $E_r>0$.`),
            ],
            check: check('Which identity gives electric field from a known electrostatic potential?', 'E = −∇V', ['E = ∇V', 'E = V/r² in every field', 'E = −V'], 'the negative gradient points toward decreasing potential.'),
          },
        ],
        questions: [
          bank('A dipole has Q=4 nC and separation d=3 mm. What is p?', '1.2×10⁻¹¹ C·m', ['1.2×10⁻⁶ C·m', '7 nC·m', '12 C·m'], 'p=Qd=(4×10⁻⁹)(3×10⁻³)=1.2×10⁻¹¹ C·m.'),
          bank('For V=kp cosθ/r², which term contributes to Eφ?', 'Zero, because V does not depend on φ', ['−∂V/∂r', '(1/r)∂V/∂θ', ( '1/(r sinθ)' ) + '∂V/∂φ'], 'the spherical φ derivative is zero when V has no φ dependence.'),
          bank('At θ=90° for an ideal dipole, what is the far-field potential?', 'Zero', ['Maximum positive', 'Maximum negative', 'Infinite'], 'cos 90°=0, so the dipole potential in that direction is zero.'),
        ],
      },
      {
        title: 'Find electric field from potential',
        description: 'Take the negative gradient of a given potential, and interpret the result in Cartesian or spherical coordinates.',
        groups: [
          {
            title: 'Differentiate each coordinate component',
            blocks: [
              text(String.raw`Potential is a scalar function of position. The electric field points in the direction where the potential **falls fastest**, which is why there is a minus sign:`),
              latex(String.raw`\mathbf E=-\nabla V=-\left(\frac{\partial V}{\partial x}\mathbf a_x+\frac{\partial V}{\partial y}\mathbf a_y+\frac{\partial V}{\partial z}\mathbf a_z\right)`),
              text(String.raw`**Method:**

**1.** Take one partial derivative per coordinate.

**2.** Attach the matching unit vector.

**3.** Put the minus sign in front.

**4.** Only **then** substitute the point's coordinates.

Units check: volts divided by metres gives V/m.`),
            ],
            check: check('If V=5x²−2y, what is Ex?', '−10x', ['10x', '−2', '5x²'], 'Ex=−∂V/∂x=−10x.'),
          },
          {
            title: 'Practice the coordinate and sign steps',
            blocks: [
              text(String.raw`**Example.** $V=2xy^3-3z$. Find $\mathbf E$ at $P=(3,\,2,\,1)$.`),
              text(String.raw`**Step 1: gradient.**`),
              latex(String.raw`\nabla V=2y^3\,\mathbf a_x+6xy^2\,\mathbf a_y-3\,\mathbf a_z`),
              text(String.raw`**Step 2: negate.**`),
              latex(String.raw`\mathbf E=-2y^3\,\mathbf a_x-6xy^2\,\mathbf a_y+3\,\mathbf a_z`),
              text(String.raw`**Step 3: substitute** $x=3,\ y=2,\ z=1$.`),
              latex(String.raw`\boxed{\mathbf E(P)=(-16,\ -72,\ 3)\ \mathrm{V/m}}`),
              text(String.raw`**Spherical coordinates.** The two factors people forget are $1/r$ and $1/(r\sin\theta)$ in the gradient. A dependable exam habit is to write the full coordinate-specific gradient *before* differentiating.`),
              latex(String.raw`\nabla V=\frac{\partial V}{\partial r}\mathbf a_r+\frac1r\frac{\partial V}{\partial\theta}\mathbf a_\theta+\frac{1}{r\sin\theta}\frac{\partial V}{\partial\phi}\mathbf a_\phi`),
            ],
            check: check('For V=2xy³−3z, what is Ez?', '+3 V/m', ['−3 V/m', '0 V/m', '−3z V/m'], 'Ez=−∂V/∂z=−(−3)=+3.'),
          },
          {
            title: 'Cylindrical gradient and the first note example',
            blocks: [
              text(String.raw`In cylindrical coordinates the angular part of the gradient carries a **scale factor**, because a small angle $d\phi$ moves you a distance $\rho\,d\phi$.`),
              latex(String.raw`\nabla V=\frac{\partial V}{\partial\rho}\mathbf a_\rho+\frac1\rho\frac{\partial V}{\partial\phi}\mathbf a_\phi+\frac{\partial V}{\partial z}\mathbf a_z`),
              text(String.raw`In free space, also remember $\mathbf D=\varepsilon_0\mathbf E$ and $\rho_v=\nabla\cdot\mathbf D=-\varepsilon_0\nabla^2V$.`),
              text(String.raw`**Worked example.** $V=15\rho z^2\sin\phi$ at $P(\rho=2\text{ m},\ \phi=60^\circ,\ z=1\text{ m})$. Find $V$, $\mathbf E$, $\mathbf D$ and $\rho_v$.`),
              text(String.raw`**Step 1: potential at the point.**`),
              latex(String.raw`V(P)=15(2)(1)^2\sin60^\circ\approx25.98\ \mathrm V`),
              text(String.raw`**Step 2: gradient, then substitute.**`),
              latex(String.raw`\nabla V=15z^2\sin\phi\,\mathbf a_\rho+15z^2\cos\phi\,\mathbf a_\phi+30\rho z\sin\phi\,\mathbf a_z\;\Rightarrow\;\nabla V(P)=12.99\,\mathbf a_\rho+7.50\,\mathbf a_\phi+51.96\,\mathbf a_z`),
              latex(String.raw`\boxed{\mathbf E(P)=(-12.99\,\mathbf a_\rho-7.50\,\mathbf a_\phi-51.96\,\mathbf a_z)\ \mathrm{V/m}}`),
              text(String.raw`**Step 3: flux density.** $\mathbf D=\varepsilon_0\mathbf E$.`),
              latex(String.raw`\mathbf D(P)\approx(-1.150\times10^{-10}\,\mathbf a_\rho-6.641\times10^{-11}\,\mathbf a_\phi-4.599\times10^{-10}\,\mathbf a_z)\ \mathrm{C/m^2}`),
              text(String.raw`**Step 4: charge density.** The cylindrical Laplacian is:`),
              latex(String.raw`\nabla^2V=\frac1\rho\frac{\partial}{\partial\rho}\!\left(\rho\frac{\partial V}{\partial\rho}\right)+\frac1{\rho^2}\frac{\partial^2V}{\partial\phi^2}+\frac{\partial^2V}{\partial z^2}`),
              text(String.raw`For this $V$ the radial and angular terms cancel, leaving $\nabla^2V=30\rho\sin\phi$, which is $51.96\ \mathrm{V/m^2}$ at $P$.`),
              latex(String.raw`\boxed{\rho_v=-\varepsilon_0\nabla^2V=-4.599\times10^{-10}\ \mathrm{C/m^3}}`),
            ],
            check: check('Why does the cylindrical gradient’s aφ term include 1/ρ?', 'Angular distance changes with radius, so the coordinate scale factor is required', ['Because φ is measured in metres', 'To convert volts into coulombs', 'It is optional when using degrees'], 'the physical distance for a small angle is ρ dφ, which gives the 1/ρ factor.'),
          },
          {
            title: 'Second note example: Cartesian potential to field and charge density',
            blocks: [
              text(String.raw`**Question.** $V=xy^2+3z^2$ at $P(1,\,-2,\,3)$. Find the voltage, the electric field, the field direction and the volume charge density.`),
              text(String.raw`**Part 1: voltage.**`),
              latex(String.raw`V(P)=(1)(-2)^2+3(3)^2=4+27=\boxed{31\ \mathrm V}`),
              text(String.raw`**Part 2: electric field.** Differentiate first, substitute second.`),
              latex(String.raw`\nabla V=y^2\,\mathbf a_x+2xy\,\mathbf a_y+6z\,\mathbf a_z\;\Rightarrow\;\mathbf E=-y^2\,\mathbf a_x-2xy\,\mathbf a_y-6z\,\mathbf a_z`),
              latex(String.raw`\boxed{\mathbf E(P)=(-4\,\mathbf a_x+4\,\mathbf a_y-18\,\mathbf a_z)\ \mathrm{V/m}}`),
              text(String.raw`**Part 3: direction.** Divide by the magnitude.`),
              latex(String.raw`\lVert\mathbf E\rVert=\sqrt{16+16+324}=\sqrt{356}\approx18.868\ \mathrm{V/m},\qquad \mathbf a_E\approx-0.212\,\mathbf a_x+0.212\,\mathbf a_y-0.954\,\mathbf a_z`),
              text(String.raw`**Part 4: volume charge density** in free space, $\rho_v=-\varepsilon_0\nabla^2V$.`),
              latex(String.raw`\nabla^2V=\underbrace{0}_{\partial^2/\partial x^2}+\underbrace{2x}_{\partial^2/\partial y^2}+\underbrace{6}_{\partial^2/\partial z^2}=2x+6=8\ \text{ at }x=1`),
              latex(String.raw`\boxed{\rho_v=-8\varepsilon_0\approx-7.083\times10^{-11}\ \mathrm{C/m^3}}`),
            ],
            check: check('For V=xy²+3z² at P(1,−2,3), what is ρv in free space?', '−8ε₀ C/m³ (about −7.08×10⁻¹¹ C/m³)', ['+8ε₀ C/m³', '0 C/m³', '−ε₀ C/m³'], 'ρv=−ε₀∇²V, and the Laplacian at x=1 is 8.'),
          },
        ],
        questions: [
          bank('For V=2xy³−3z, what is the electric-field component Ey?', '−6xy²', ['+6xy²', '−2y³', '+3'], 'Ey=−∂V/∂y=−6xy².'),
          bank('When should you substitute the point coordinates into a potential function?', 'After calculating the required derivatives', ['Before differentiating every time', 'Only after finding the field magnitude', 'Never'], 'differentiate symbolically first so the field remains correct at any point.'),
          bank('For V=xy²+3z² at (1,−2,3), what is the electric field?', '(−4 ax+4 ay−18 az) V/m', '(−4 ax−4 ay−18 az) V/m|(+4 ax−4 ay+18 az) V/m|0 V/m'.split('|'), 'E=−∇V; differentiate each coordinate component and substitute (1,−2,3).'),
          bank('For V=15ρz²sinφ at (2,60°,1), what is the cylindrical aφ component of ∇V?', '7.50 V/m', ['15.0 V/m', '−7.50 V/m', '0 V/m'], '(1/ρ)∂V/∂φ=(1/ρ)(15ρz²cosφ)=15z²cosφ=7.50 V/m.'),
          bank('If a potential is constant everywhere in a region, what is E there?', 'Zero', ['Constant and nonzero', 'Infinite', 'Undefined'], 'the gradient of a constant is zero.'),
        ],
      },
    ],
  },
  {
    title: '4. Poisson’s and Laplace’s Equations',
    description: 'Use charge density to choose Poisson’s equation or Laplace’s equation, then solve a one-dimensional boundary-value problem.',
    capstoneGoal: 'Solve one-dimensional potential boundary problems and obtain the electric field with the correct direction.',
    topics: [
      {
        title: 'Choose Poisson or Laplace and solve a 1-D boundary problem',
        description: 'Relate potential curvature to charge density and apply conductor boundary voltages.',
        groups: [
          {
            title: 'Charge present: Poisson; no charge: Laplace',
            blocks: [
              text(String.raw`**Which equation do I use?** Look at the charge in the region:

| Situation | Equation |
| --- | --- |
| Volume charge $\rho_v$ is present | **Poisson**: $\nabla^2V=-\rho_v/\varepsilon_0$ |
| No charge in the region | **Laplace**: $\nabla^2V=0$ |`),
              latex(String.raw`\nabla^2V=-\frac{\rho_v}{\varepsilon_0}\quad\text{(Poisson)},\qquad \nabla^2V=0\quad\text{(Laplace)},\qquad E_x=-\frac{dV}{dx}`),
              text(String.raw`In Cartesian coordinates $\nabla^2V=\dfrac{\partial^2V}{\partial x^2}+\dfrac{\partial^2V}{\partial y^2}+\dfrac{\partial^2V}{\partial z^2}$. Cylindrical and spherical forms have extra coordinate factors, so take them from the formula sheet.

**One-dimensional recipe:** integrate twice, then use the two boundary voltages to find the two constants. In a charge-free 1-D region, $d^2V/dx^2=0$ gives a **straight-line** voltage profile.`),
            ],
            check: check('Which equation applies in a region with zero volume charge density?', 'Laplace’s equation, ∇²V=0', ['Poisson’s equation with nonzero ρv', 'Coulomb’s law', 'Gauss’s law for magnetism'], 'with ρv=0, Poisson’s equation reduces to Laplace’s equation.'),
          },
          {
            title: 'Worked class-note problem: two conductors at different voltages',
            blocks: [
              text(String.raw`**Question.** Conductors at $x=0$ and $x=10$ m bound a charge-free 1-D region. The first is grounded, $V(0)=0$, and the second is held at $V(10)=200$ V. Find $V(x)$ and $\mathbf E(x)$.`),
              text(String.raw`**Step 1: Laplace in 1-D, integrate twice.**`),
              latex(String.raw`\frac{d^2V}{dx^2}=0\;\Rightarrow\;\frac{dV}{dx}=A\;\Rightarrow\;V=Ax+B`),
              text(String.raw`**Step 2: apply the boundary conditions.**

| Condition | Result |
| --- | --- |
| $V(0)=0$ | $B=0$ |
| $V(10)=200$ | $10A=200\Rightarrow A=20$ V/m |`),
              latex(String.raw`\boxed{V(x)=20x\ \mathrm V\quad(0\le x\le10\text{ m})}`),
              text(String.raw`**Step 3: field.**`),
              latex(String.raw`\boxed{\mathbf E=-\nabla V=-20\,\mathbf a_x\ \mathrm{V/m}}`),
              text(String.raw`The field points from the higher-potential plate at $x=10$ m toward the grounded plate at $x=0$.`),
            ],
            check: check('For V(x)=20x V, what is the electric field?', '−20 ax V/m', ['+20 ax V/m', '20x ax V/m', 'Zero'], 'E=−dV/dx ax, so it points in the negative x direction.'),
          },
          {
            title: 'A simple Poisson calculation with uniform charge',
            blocks: [
              text(String.raw`**Problem A: uniform charge in 1-D.** $\rho_v=2.5\times10^{-8}\ \mathrm{C/m^3}$, $V(5\text{ m})=20$ V and $V(10\text{ m})=250$ V. Poisson's equation gives a parabola:`),
              latex(String.raw`V(x)=-\frac{\rho_v}{2\varepsilon_0}x^2+Ax+B,\qquad c=\frac{\rho_v}{2\varepsilon_0}=1411.79\ \mathrm{V/m^2}`),
              text(String.raw`Write the two boundary equations and subtract to find $A$, then back-substitute for $B$:

| Equation | Expression |
| --- | --- |
| at $x=5$ | $20=-25c+5A+B$ |
| at $x=10$ | $250=-100c+10A+B$ |
| result | $A=21{,}222.87$ V/m, $B=-70{,}799.56$ V |`),
              latex(String.raw`V(x)=-1411.79\,x^2+21222.87\,x-70799.56\ \mathrm V,\qquad E_x=-\frac{dV}{dx}=2823.58\,x-21222.87\ \mathrm{V/m}`),
              text(String.raw`**Check:** $V(5)=20$ V and $V(10)=250$ V. At the boundaries $E(5)\approx-7.10\times10^{3}$ V/m and $E(10)\approx+7.01\times10^{3}$ V/m. The values are large because the note specifies an unusually large charge density.`),
              text(String.raw`**Problem B: cylindrical charge density.** Here $\rho_v=25/\rho$ pC/m³, $V(\rho=2\text{ m})=0$ and $V(\rho=4\text{ m})=120$ V, with radial dependence only. Poisson's equation reads:`),
              latex(String.raw`\frac1\rho\frac{d}{d\rho}\!\left(\rho\frac{dV}{d\rho}\right)=-\frac{25\times10^{-12}}{\varepsilon_0\,\rho}`),
              text(String.raw`Multiply by $\rho$ and integrate twice. With $C=25\times10^{-12}/\varepsilon_0=2.82358$ V/m the solution has the form $V=-C\rho+A\ln\rho+B$, and the two boundary values give $A=181.2705$ V and $B=-120$ V.`),
              latex(String.raw`V(\rho)=-2.82358\,\rho+181.2705\ln\rho-120\ \mathrm V,\qquad E_\rho=-\frac{dV}{d\rho}=2.82358-\frac{181.2705}{\rho}\ \mathrm{V/m}`),
              text(String.raw`Here $\rho$ is in metres and $\ln$ acts on the pure number $\rho/(1\text{ m})$. Boundary check: $V(2)=0$ and $V(4)=120$ V. Field values: $E_\rho(2)\approx-87.81$ V/m and $E_\rho(4)\approx-42.49$ V/m.`),
              text(String.raw`**Exam self-check.** Differentiate your final $V$ twice.

If the result is **zero**, it satisfies Laplace. If it equals $-\rho_v/\varepsilon_0$, it satisfies Poisson. Then confirm that $E=-dV/dx$ has units of V/m.`),
            ],
            check: check('For a constant nonzero ρv in 1-D, what is d²V/dx²?', '−ρv/ε₀', ['0', '+ρv/ε₀', '−ε₀/ρv'], 'Poisson’s equation sets the second derivative equal to negative charge density divided by permittivity.'),
          },
          {
            title: 'Begin 2-D Laplace separation of variables',
            blocks: [
              text(String.raw`The notes also begin a **two-dimensional** Cartesian Laplace solution. With no charge:`),
              latex(String.raw`\frac{\partial^2V}{\partial x^2}+\frac{\partial^2V}{\partial y^2}=0`),
              text(String.raw`**Separation of variables.** Try a product solution $V(x,y)=X(x)\,Y(y)$.

**Step 1:** substitute to get $X''Y+XY''=0$.

**Step 2:** divide by $XY$ to separate the variables:`),
              latex(String.raw`\frac{X''}{X}=-\frac{Y''}{Y}=k^2`),
              text(String.raw`**Step 3:** the left side depends only on $x$ and the right side only on $y$, so **both must equal the same constant**. That splits the problem into two ordinary equations:`),
              latex(String.raw`X''-k^2X=0,\qquad Y''+k^2Y=0`),
              text(String.raw`| Equation | Solution (for $k>0$) |
| --- | --- |
| $X''-k^2X=0$ | $X=A\cosh(kx)+B\sinh(kx)$ |
| $Y''+k^2Y=0$ | $Y=C\cos(ky)+D\sin(ky)$ |

One separated solution is the product $V=XY$. Boundary conditions fix the constants and decide which modes are combined. The later Fourier-series step is beyond the taught notes.`),
            ],
            check: check('After setting V=XY, what equation results when the 2-D Laplace equation is divided by XY?', 'X″/X = −Y″/Y', ['X/Y = 0', 'X″Y″ = 1', 'X+Y=0'], 'substitute V=XY into Vxx+Vyy=0 and divide by XY.'),
          },
        ],
        questions: [
          bank('For the note’s plates at 0 V and 200 V, separated by 10 m, what is the voltage profile?', 'V(x)=20x V', ['V(x)=200x V', 'V(x)=10/x V', 'V(x)=0 V'], 'the charge-free 1-D solution is linear; the slope is (200−0)/10=20 V/m.'),
          bank('If V=Ax+B and V(0)=0, what is B?', '0', ['A', '−A', '10A'], 'substitute x=0: V(0)=B.'),
          bank('What is the electric field direction between a 200 V plate at x=10 and a 0 V plate at x=0?', 'Toward negative x', ['Toward positive x', 'Along y', 'There is no field'], 'electric field points from higher potential to lower potential.'),
          bank('A computed potential has d²V/dx²=−ρv/ε₀. Which equation does it satisfy?', 'Poisson’s equation', ['Laplace’s equation only', 'Coulomb’s law', 'The continuity equation'], 'nonzero source charge appears in Poisson’s equation.'),
          bank('For ρv=25/ρ pC/m³, V(2 m)=0, and V(4 m)=120 V, what is the radial potential shape?', 'V(ρ)=−Cρ+A lnρ+B', ['V(ρ)=Aρ+B only', 'V(ρ)=C/ρ²', 'V(ρ)=0 everywhere'], 'the cylindrical radial Laplacian with density proportional to 1/ρ integrates to a linear term plus lnρ.'),
          bank('In the one-dimensional Poisson note problem, which equation must the answer satisfy?', 'd²V/dx²=−ρv/ε₀', ['d²V/dx²=0', 'dV/dx=−ρv/ε₀', 'V=−ε₀ρv'], 'a constant nonzero volume charge density uses Poisson’s equation.'),
          bank('For a charge-free two-dimensional Cartesian region, what equation does V satisfy?', '∂²V/∂x²+∂²V/∂y²=0', ['∂V/∂x+∂V/∂y=0', '∂²V/∂x²−∂²V/∂y²=1', 'V=0 at every point'], 'the 2-D Laplace equation is the sum of the second derivatives in x and y equal to zero.'),
        ],
      },
    ],
  },
];

const topicContents = (topic: TopicSeed) => topic.groups.flatMap((group) => [
  { type: 'group' as const, content: group.title, blocks: group.blocks },
  {
    type: 'quiz' as const,
    content: 'Quick check',
    quiz: group.check,
  },
]);

const makeChapterExercise = (chapter: ChapterSeed) => {
  const questions: BankQuestion[] = [];
  for (let index = 0; questions.length < 8; index++) {
    let added = false;
    for (const topic of chapter.topics) {
      if (topic.questions[index]) {
        questions.push(topic.questions[index]);
        added = true;
        if (questions.length === 8) break;
      }
    }
    if (!added) break;
  }
  return {
    title: 'Exam Practice: ' + chapter.title.replace(/^\d+\.\s*/, ''),
    instructions: 'Try each question before opening the explanation. Show your working for calculations, keep vector directions, and include SI units.',
    questions: questions.map((q) => ({
      type: 'mcq' as const,
      question: q.question,
      options: q.options,
      correctAnswer: q.answer,
      explanation: q.explanation,
      xp: 20,
    })),
  };
};

async function seed(): Promise<void> {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing from server/.env');
  await mongoose.connect(process.env.MONGODB_URI);

  const learner = await User.findOne({ email: TARGET_EMAIL.toLowerCase() }).select('_id name email');
  if (!learner) throw new Error(`No user account found for ${TARGET_EMAIL}; no course data was changed.`);

  let course = await Course.findOne({ slug: COURSE_SLUG });
  if (course && String(course.creator || '') !== String(learner._id)) {
    throw new Error(`Course slug ${COURSE_SLUG} already belongs to another owner; no course data was changed.`);
  }
  const metadata = {
    title: 'Electrostatics Made Easy: CPE 331 Exam Prep',
    slug: COURSE_SLUG,
    description: 'A step-by-step, beginner-friendly guide to the Electrostatics material covered in CPE 331, with worked class-note questions and practice after each concept.',
    longDescription: 'Learn point-charge forces, electric fields, superposition, Gauss’s law, charge distributions, line charges, work, electric potential, dipoles, and one-dimensional Poisson and Laplace boundary problems. Every calculation is broken into small steps, and the course includes frequent checks and exam-style practice.',
    category: 'Electrical Engineering',
    tags: ['CPE 331', 'Electrostatics', 'Electric Field', 'Coulomb Law', 'Gauss Law', 'Exam Preparation'],
    track: 'academic' as const,
    academicMeta: { courseCode: 'CPE 331', faculty: 'Engineering & Technology', department: 'Computer Engineering', level: '300L' as const, creditUnits: 3 },
    difficulty: 'beginner' as const,
    authors: [{ name: 'SabiLearn Course Team', avatar: '', role: 'Instructor', bio: 'Electrostatics exam preparation, explained one step at a time.' }],
    whatYouWillLearn: [
      'Calculate Coulomb forces from charges and 3-D position vectors.',
      'Find electric fields from point charges and combine fields by superposition.',
      'Apply Gauss’s law and the divergence theorem to box and cylindrical surfaces.',
      'Use charge densities and derive the field of a finite or infinite line charge.',
      'Calculate work and potential differences using line integrals.',
      'Find potential from point charges and dipoles, then calculate E = −∇V.',
      'Solve one-dimensional Poisson and Laplace boundary-value problems.'
    ],
    prerequisites: ['Basic algebra, powers, square roots, and coordinate geometry. Each vector and calculus step used in the lessons is explained.'],
    isPublished: false,
    isFree: true,
    price: 0,
    isAiGenerated: true,
    creator: learner._id,
    visibility: 'private' as const,
    sourceSummary: 'Based on the supplied UIL CPE 331 class notes, the supplied Electromagnetic Field Theories for Engineering textbook (Electrostatic Field chapter and the taught Poisson/Laplace material), and CPE 331 past examination papers. Original explanations and worked solutions are written for this course.',
    order: 0,
  };

  if (!course) course = await Course.create(metadata);
  else {
    Object.assign(course, metadata);
    await course.save();
  }

  let firstTopicId: mongoose.Types.ObjectId | undefined;
  let topicCount = 0;
  let questionCount = 0;
  for (let chapterIndex = 0; chapterIndex < courseChapters.length; chapterIndex++) {
    const chapterData = courseChapters[chapterIndex];
    const chapter = await Chapter.findOneAndUpdate(
      { course: course._id, title: chapterData.title },
      {
        $set: {
          description: chapterData.description,
          order: chapterIndex + 1,
          capstoneGoal: chapterData.capstoneGoal,
          capstoneDifficulty: 'medium',
          exercise: makeChapterExercise(chapterData),
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );

    for (let topicIndex = 0; topicIndex < chapterData.topics.length; topicIndex++) {
      const topicData = chapterData.topics[topicIndex];
      const topic = await Topic.findOneAndUpdate(
        { course: course._id, chapter: chapter._id, title: topicData.title },
        {
          $set: {
            description: topicData.description,
            order: topicIndex + 1,
            xp: 50,
            isPublished: true,
            isGenerated: false,
            contents: topicContents(topicData),
          },
          $setOnInsert: { course: course._id, chapter: chapter._id, title: topicData.title },
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
      );
      if (!firstTopicId) firstTopicId = topic._id;
      topicCount++;

      for (const q of topicData.questions) {
        await MCQ.findOneAndUpdate(
          { topic: topic._id, question: q.question },
          {
            $set: {
              options: q.options.map((option) => ({ text: option, isCorrect: option === q.answer })),
              explanation: q.explanation,
            },
            $setOnInsert: { topic: topic._id, question: q.question },
          },
          { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
        );
        questionCount++;
      }
    }
  }

  if (firstTopicId) {
    await UserProgress.findOneAndUpdate(
      { user: learner._id, course: course._id },
      {
        $setOnInsert: {
          user: learner._id,
          course: course._id,
          lastTopic: firstTopicId,
          lastContentIndex: 0,
          completedTopics: [],
          completedChapters: [],
          passedExercises: [],
          percentCompleted: 0,
          isCompleted: false,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
  }

  const [savedChapters, savedTopics, savedProgress] = await Promise.all([
    Chapter.find({ course: course._id }).sort({ order: 1 }),
    Topic.find({ course: course._id }).sort({ order: 1 }),
    UserProgress.findOne({ user: learner._id, course: course._id }),
  ]);
  const savedMcqs = await MCQ.find({ topic: { $in: savedTopics.map((topic) => topic._id) } });
  const issues: string[] = [];
  if (savedChapters.length !== courseChapters.length) issues.push(`Expected ${courseChapters.length} chapters, found ${savedChapters.length}.`);
  if (savedTopics.length !== topicCount) issues.push(`Expected ${topicCount} topics, found ${savedTopics.length}.`);
  if (!savedProgress) issues.push('Learner progress record is missing.');
  if (course.visibility !== 'private' || course.isPublished || String(course.creator) !== String(learner._id)) {
    issues.push('Course privacy, publication, or ownership does not match the requested setup.');
  }
  for (const topic of savedTopics) {
    const contents = topic.contents || [];
    const quizCount = contents.filter((item: any) => item.type === 'quiz').length;
    const groupCount = contents.filter((item: any) => item.type === 'group').length;
    if (!groupCount || quizCount < 2 || contents.some((item: any) => item.type === 'group' && !item.blocks?.length)) {
      issues.push(`Topic '${topic.title}' is missing lesson blocks or progressive checks.`);
    }
  }
  for (const mcq of savedMcqs) {
    if (mcq.options.filter((option) => option.isCorrect).length !== 1) {
      issues.push(`Question '${mcq.question}' does not have exactly one correct option.`);
    }
  }
  for (const chapter of savedChapters) {
    for (const question of chapter.exercise?.questions || []) {
      if (!(question as any).options?.includes((question as any).correctAnswer)) {
        issues.push(`Chapter assessment question '${(question as any).question}' has no matching answer option.`);
      }
    }
  }
  const savedLessonText = savedTopics.flatMap((topic) => (topic.contents || []).flatMap((item: any) => [
    item.content || '',
    ...(item.blocks || []).map((block: any) => block.content || ''),
  ])).join('\n');
  for (const requiredText of [
    String.raw`d\Omega=\frac{dS\cos\theta}{R^2}`,
    'A(1,2,3)',
    'B(2,4,5)',
    '-46.5',
    String.raw`V=15\rho z^2\sin\phi`,
    String.raw`-8\varepsilon_0`,
    String.raw`\frac{X''}{X}=-\frac{Y''}{Y}`,
    'V=XY',
  ]) {
    if (!savedLessonText.includes(requiredText)) issues.push(`Saved lessons are missing required note coverage: ${requiredText}`);
  }
  if (issues.length) throw new Error(`Seed validation failed: ${issues.join(' ')}`);

  console.log(JSON.stringify({
    courseId: String(course._id),
    slug: course.slug,
    learner: learner.email,
    chapters: courseChapters.length,
    topics: topicCount,
    topicPracticeQuestions: questionCount,
    chapterAssessments: savedChapters.reduce((sum, chapter) => sum + (chapter.exercise?.questions.length || 0), 0),
    progressiveChecks: savedTopics.reduce((sum, topic) => sum + topic.contents.filter((item: any) => item.type === 'quiz').length, 0),
    validation: 'passed',
    courseVisibility: course.visibility,
    isPublished: course.isPublished,
  }, null, 2));
}

seed()
  .catch((error) => {
    console.error('Electrostatics seed failed:', error.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
