/* Baza formula. „# Oblast“ započinje grupu, a svaki red je: naziv i ključne reči | LaTeX */
const FORMULE = String.raw`
# Trigonometrija
Osnovni identitet | \sin^2\alpha+\cos^2\alpha=1
Tangens preko sinusa i kosinusa | \tg\alpha=\frac{\sin\alpha}{\cos\alpha}
Kotangens preko sinusa i kosinusa | \ctg\alpha=\frac{\cos\alpha}{\sin\alpha}
Proizvod tangensa i kotangensa | \tg\alpha\cdot\ctg\alpha=1
Tangens i kosinus | 1+\tg^2\alpha=\frac{1}{\cos^2\alpha}
Kotangens i sinus | 1+\ctg^2\alpha=\frac{1}{\sin^2\alpha}
Sinus zbira, adiciona formula | \sin\left(\alpha+\beta\right)=\sin\alpha\cos\beta+\cos\alpha\sin\beta
Sinus razlike, adiciona formula | \sin\left(\alpha-\beta\right)=\sin\alpha\cos\beta-\cos\alpha\sin\beta
Kosinus zbira, adiciona formula | \cos\left(\alpha+\beta\right)=\cos\alpha\cos\beta-\sin\alpha\sin\beta
Kosinus razlike, adiciona formula | \cos\left(\alpha-\beta\right)=\cos\alpha\cos\beta+\sin\alpha\sin\beta
Tangens zbira, adiciona formula | \tg\left(\alpha+\beta\right)=\frac{\tg\alpha+\tg\beta}{1-\tg\alpha\tg\beta}
Tangens razlike, adiciona formula | \tg\left(\alpha-\beta\right)=\frac{\tg\alpha-\tg\beta}{1+\tg\alpha\tg\beta}
Kotangens zbira, adiciona formula | \ctg\left(\alpha+\beta\right)=\frac{\ctg\alpha\ctg\beta-1}{\ctg\alpha+\ctg\beta}
Sinus dvostrukog ugla | \sin2\alpha=2\sin\alpha\cos\alpha
Kosinus dvostrukog ugla | \cos2\alpha=\cos^2\alpha-\sin^2\alpha
Kosinus dvostrukog ugla preko kosinusa | \cos2\alpha=2\cos^2\alpha-1
Kosinus dvostrukog ugla preko sinusa | \cos2\alpha=1-2\sin^2\alpha
Tangens dvostrukog ugla | \tg2\alpha=\frac{2\tg\alpha}{1-\tg^2\alpha}
Sinus trostrukog ugla | \sin3\alpha=3\sin\alpha-4\sin^3\alpha
Kosinus trostrukog ugla | \cos3\alpha=4\cos^3\alpha-3\cos\alpha
Kvadrat sinusa, snižavanje stepena | \sin^2\alpha=\frac{1-\cos2\alpha}{2}
Kvadrat kosinusa, snižavanje stepena | \cos^2\alpha=\frac{1+\cos2\alpha}{2}
Sinus polovine ugla, poluugao | \sin^2\frac{\alpha}{2}=\frac{1-\cos\alpha}{2}
Kosinus polovine ugla, poluugao | \cos^2\frac{\alpha}{2}=\frac{1+\cos\alpha}{2}
Tangens polovine ugla, poluugao | \tg\frac{\alpha}{2}=\frac{\sin\alpha}{1+\cos\alpha}
Zbir sinusa u proizvod | \sin\alpha+\sin\beta=2\sin\frac{\alpha+\beta}{2}\cos\frac{\alpha-\beta}{2}
Razlika sinusa u proizvod | \sin\alpha-\sin\beta=2\cos\frac{\alpha+\beta}{2}\sin\frac{\alpha-\beta}{2}
Zbir kosinusa u proizvod | \cos\alpha+\cos\beta=2\cos\frac{\alpha+\beta}{2}\cos\frac{\alpha-\beta}{2}
Razlika kosinusa u proizvod | \cos\alpha-\cos\beta=-2\sin\frac{\alpha+\beta}{2}\sin\frac{\alpha-\beta}{2}
Zbir tangensa u proizvod | \tg\alpha+\tg\beta=\frac{\sin\left(\alpha+\beta\right)}{\cos\alpha\cos\beta}
Proizvod sinusa i kosinusa u zbir | \sin\alpha\cos\beta=\frac{1}{2}\left(\sin\left(\alpha+\beta\right)+\sin\left(\alpha-\beta\right)\right)
Proizvod kosinusa u zbir | \cos\alpha\cos\beta=\frac{1}{2}\left(\cos\left(\alpha-\beta\right)+\cos\left(\alpha+\beta\right)\right)
Proizvod sinusa u zbir | \sin\alpha\sin\beta=\frac{1}{2}\left(\cos\left(\alpha-\beta\right)-\cos\left(\alpha+\beta\right)\right)
Sinus preko tangensa poluugla, univerzalna smena | \sin\alpha=\frac{2\tg\frac{\alpha}{2}}{1+\tg^2\frac{\alpha}{2}}
Kosinus preko tangensa poluugla, univerzalna smena | \cos\alpha=\frac{1-\tg^2\frac{\alpha}{2}}{1+\tg^2\frac{\alpha}{2}}
Neparnost sinusa | \sin\left(-\alpha\right)=-\sin\alpha
Parnost kosinusa | \cos\left(-\alpha\right)=\cos\alpha
Neparnost tangensa | \tg\left(-\alpha\right)=-\tg\alpha
Sinus i kosinus komplementnog ugla | \sin\left(\frac{\pi}{2}-\alpha\right)=\cos\alpha
Kosinus i sinus komplementnog ugla | \cos\left(\frac{\pi}{2}-\alpha\right)=\sin\alpha
Svođenje sinusa na prvi kvadrant | \sin\left(\pi-\alpha\right)=\sin\alpha
Svođenje kosinusa na prvi kvadrant | \cos\left(\pi-\alpha\right)=-\cos\alpha
Periodičnost sinusa, period | \sin\left(\alpha+2k\pi\right)=\sin\alpha,\;k\in\mathbb{Z}
Periodičnost kosinusa, period | \cos\left(\alpha+2k\pi\right)=\cos\alpha,\;k\in\mathbb{Z}
Vrednost sinusa 30 stepeni | \sin\frac{\pi}{6}=\frac{1}{2}
Vrednost sinusa 45 stepeni | \sin\frac{\pi}{4}=\frac{\sqrt{2}}{2}
Vrednost sinusa 60 stepeni | \sin\frac{\pi}{3}=\frac{\sqrt{3}}{2}
Vrednost kosinusa 30 stepeni | \cos\frac{\pi}{6}=\frac{\sqrt{3}}{2}
Vrednost kosinusa 45 stepeni | \cos\frac{\pi}{4}=\frac{\sqrt{2}}{2}
Vrednost kosinusa 60 stepeni | \cos\frac{\pi}{3}=\frac{1}{2}
Vrednost tangensa 30 stepeni | \tg\frac{\pi}{6}=\frac{\sqrt{3}}{3}
Vrednost tangensa 45 stepeni | \tg\frac{\pi}{4}=1
Vrednost tangensa 60 stepeni | \tg\frac{\pi}{3}=\sqrt{3}
Jednačina sa sinusom, rešenje | \sin x=a\Rightarrow x=\left(-1\right)^k\arcsin a+k\pi,\;k\in\mathbb{Z},\;\left|a\right|\le1
Jednačina sa kosinusom, rešenje | \cos x=a\Rightarrow x=\pm\arccos a+2k\pi,\;k\in\mathbb{Z},\;\left|a\right|\le1
Jednačina sa tangensom, rešenje | \tg x=a\Rightarrow x=\arctg a+k\pi,\;k\in\mathbb{Z}
Zbir arkus sinusa i arkus kosinusa | \arcsin x+\arccos x=\frac{\pi}{2}
Pomoćni ugao, zbir sinusa i kosinusa | a\sin x+b\cos x=\sqrt{a^2+b^2}\sin\left(x+\varphi\right),\;\cos\varphi=\frac{a}{\sqrt{a^2+b^2}},\;\sin\varphi=\frac{b}{\sqrt{a^2+b^2}}
Sinusna teorema | \frac{a}{\sin\alpha}=\frac{b}{\sin\beta}=\frac{c}{\sin\gamma}=2R
Kosinusna teorema | c^2=a^2+b^2-2ab\cos\gamma
Površina trougla preko sinusa | P=\frac{1}{2}ab\sin\gamma
# Algebra
Kvadrat zbira, binom | \left(a+b\right)^2=a^2+2ab+b^2
Kvadrat razlike, binom | \left(a-b\right)^2=a^2-2ab+b^2
Razlika kvadrata | a^2-b^2=\left(a-b\right)\left(a+b\right)
Kub zbira, binom | \left(a+b\right)^3=a^3+3a^2b+3ab^2+b^3
Kub razlike, binom | \left(a-b\right)^3=a^3-3a^2b+3ab^2-b^3
Zbir kubova | a^3+b^3=\left(a+b\right)\left(a^2-ab+b^2\right)
Razlika kubova | a^3-b^3=\left(a-b\right)\left(a^2+ab+b^2\right)
Razlika n-tih stepena | a^n-b^n=\left(a-b\right)\sum_{k=0}^{n-1}a^{n-1-k}b^k
Njutnova binomna formula | \left(a+b\right)^n=\sum_{k=0}^{n}\binom{n}{k}a^{n-k}b^k
Binomni koeficijent, kombinacije | \binom{n}{k}=\frac{n!}{k!\left(n-k\right)!}
Kvadratna jednačina, rešenja | x_{1,2}=\frac{-b\pm\sqrt{b^2-4ac}}{2a}
Diskriminanta kvadratne jednačine | D=b^2-4ac
Vietove formule, zbir rešenja | x_1+x_2=-\frac{b}{a}
Vietove formule, proizvod rešenja | x_1\cdot x_2=\frac{c}{a}
Teme parabole | T\left(-\frac{b}{2a},\frac{4ac-b^2}{4a}\right)
Proizvod stepena iste osnove | a^m\cdot a^n=a^{m+n}
Količnik stepena iste osnove | \frac{a^m}{a^n}=a^{m-n}
Stepen stepena | \left(a^m\right)^n=a^{m\cdot n}
Negativan stepen | a^{-n}=\frac{1}{a^n}
Koren kao stepen | \sqrt[n]{a^m}=a^{\frac{m}{n}},\;a>0
Koren iz kvadrata, apsolutna vrednost | \sqrt{a^2}=\left|a\right|
Logaritam proizvoda | \log_a\left(xy\right)=\log_a x+\log_a y
Logaritam količnika | \log_a\frac{x}{y}=\log_a x-\log_a y
Logaritam stepena | \log_a x^r=r\log_a x,\;x>0
Promena osnove logaritma | \log_a x=\frac{\log_b x}{\log_b a}
Definicija logaritma | a^{\log_a x}=x
Nejednakost aritmetičke i geometrijske sredine | \frac{a+b}{2}\ge\sqrt{ab},\;a,b\ge0
Nejednakost trougla | \left|a+b\right|\le\left|a\right|+\left|b\right|
Bernulijeva nejednakost | \left(1+x\right)^n\ge1+nx,\;x>-1,\;n\in\mathbb{N}
Aritmetički niz, opšti član | a_n=a_1+\left(n-1\right)d
Aritmetički niz, zbir | S_n=\frac{n}{2}\left(a_1+a_n\right)
Geometrijski niz, opšti član | a_n=a_1q^{n-1}
Geometrijski niz, zbir | S_n=a_1\frac{1-q^n}{1-q},\;q\ne1
Beskonačan geometrijski red, zbir | \sum_{n=0}^{\infty}q^n=\frac{1}{1-q},\;\left|q\right|<1
Zbir prvih n brojeva | \sum_{k=1}^{n}k=\frac{n\left(n+1\right)}{2}
Zbir kvadrata prvih n brojeva | \sum_{k=1}^{n}k^2=\frac{n\left(n+1\right)\left(2n+1\right)}{6}
Zbir kubova prvih n brojeva | \sum_{k=1}^{n}k^3=\left(\frac{n\left(n+1\right)}{2}\right)^2
# Kompleksni brojevi
Imaginarna jedinica | i^2=-1
Algebarski oblik | z=x+iy
Moduo kompleksnog broja | \left|z\right|=\sqrt{x^2+y^2}
Konjugovani broj i moduo | z\cdot\overline{z}=\left|z\right|^2
Trigonometrijski oblik sa sinusom i kosinusom | z=r\left(\cos\varphi+i\sin\varphi\right)
Ojlerova formula | e^{i\varphi}=\cos\varphi+i\sin\varphi
Moavrova formula, stepenovanje | \left(\cos\varphi+i\sin\varphi\right)^n=\cos n\varphi+i\sin n\varphi
Korenovanje kompleksnog broja | \sqrt[n]{z}=\sqrt[n]{r}\left(\cos\frac{\varphi+2k\pi}{n}+i\sin\frac{\varphi+2k\pi}{n}\right),\;k=0,1,\ldots,n-1
Sinus preko eksponencijalne funkcije | \sin x=\frac{e^{ix}-e^{-ix}}{2i}
Kosinus preko eksponencijalne funkcije | \cos x=\frac{e^{ix}+e^{-ix}}{2}
Deljenje kompleksnih brojeva | \frac{z_1}{z_2}=\frac{z_1\overline{z_2}}{\left|z_2\right|^2}
# Matrice i determinante
Determinanta 2×2 | \begin{vmatrix}a & b\\ c & d\end{vmatrix}=ad-bc
Determinanta 3×3, Sarusovo pravilo | \begin{vmatrix}a & b & c\\ d & e & f\\ g & h & i\end{vmatrix}=aei+bfg+cdh-ceg-bdi-afh
Inverzna matrica 2×2 | \begin{pmatrix}a & b\\ c & d\end{pmatrix}^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d & -b\\ -c & a\end{pmatrix}
Inverzna matrica preko adjungovane | A^{-1}=\frac{1}{\det A}\operatorname{adj}A
Proizvod matrice i inverzne | A\cdot A^{-1}=A^{-1}\cdot A=I_n
Inverzna matrica proizvoda | \left(A\cdot B\right)^{-1}=B^{-1}\cdot A^{-1}
Transponovana matrica proizvoda | \left(A\cdot B\right)^{T}=B^{T}\cdot A^{T}
Transponovana i inverzna matrica | \left(A^{T}\right)^{-1}=\left(A^{-1}\right)^{T}
Determinanta proizvoda | \det\left(A\cdot B\right)=\det A\cdot\det B
Determinanta inverzne matrice | \det\left(A^{-1}\right)=\frac{1}{\det A}
Determinanta transponovane matrice | \det\left(A^{T}\right)=\det A
Determinanta matrice puta broj | \det\left(\lambda A\right)=\lambda^n\det A
Kramerovo pravilo, sistem jednačina | x_k=\frac{D_k}{D},\;D\ne0
Laplasov razvoj determinante | \det A=\sum_{j=1}^{n}\left(-1\right)^{i+j}a_{ij}M_{ij}
Karakteristični polinom, sopstvene vrednosti | \det\left(A-\lambda I_n\right)=0
Sopstveni vektor | A\cdot v=\lambda v
Kejli-Hamiltonova teorema | p\left(\lambda\right)=\det\left(A-\lambda I_n\right)\Rightarrow p\left(A\right)=0
Kroneker-Kapelijeva teorema, rang | \operatorname{rang}A=\operatorname{rang}\overline{A}\Leftrightarrow\text{sistem ima rešenje}
# Vektori i geometrija
Moduo vektora, dužina | \left|\vec{a}\right|=\sqrt{a_x^2+a_y^2+a_z^2}
Skalarni proizvod preko kosinusa ugla | \vec{a}\cdot\vec{b}=\left|\vec{a}\right|\left|\vec{b}\right|\cos\varphi
Skalarni proizvod u koordinatama | \vec{a}\cdot\vec{b}=a_xb_x+a_yb_y+a_zb_z
Intenzitet vektorskog proizvoda preko sinusa ugla | \left|\vec{a}\times\vec{b}\right|=\left|\vec{a}\right|\left|\vec{b}\right|\sin\varphi
Vektorski proizvod, determinanta | \vec{a}\times\vec{b}=\begin{vmatrix}\vec{i} & \vec{j} & \vec{k}\\ a_x & a_y & a_z\\ b_x & b_y & b_z\end{vmatrix}
Mešoviti proizvod, zapremina paralelepipeda | \left[\vec{a},\vec{b},\vec{c}\right]=\begin{vmatrix}a_x & a_y & a_z\\ b_x & b_y & b_z\\ c_x & c_y & c_z\end{vmatrix}
Ugao između vektora, kosinus | \cos\varphi=\frac{\vec{a}\cdot\vec{b}}{\left|\vec{a}\right|\left|\vec{b}\right|}
Jednačina prave u prostoru | \frac{x-x_0}{l}=\frac{y-y_0}{m}=\frac{z-z_0}{n}
Jednačina ravni | A\left(x-x_0\right)+B\left(y-y_0\right)+C\left(z-z_0\right)=0
Rastojanje tačke od ravni | d=\frac{\left|Ax_0+By_0+Cz_0+D\right|}{\sqrt{A^2+B^2+C^2}}
Rastojanje dve tačke | d=\sqrt{\left(x_2-x_1\right)^2+\left(y_2-y_1\right)^2}
Prava kroz dve tačke | y-y_1=\frac{y_2-y_1}{x_2-x_1}\left(x-x_1\right)
Kružnica | \left(x-p\right)^2+\left(y-q\right)^2=r^2
Elipsa | \frac{x^2}{a^2}+\frac{y^2}{b^2}=1
Hiperbola | \frac{x^2}{a^2}-\frac{y^2}{b^2}=1
Parabola | y^2=2px
Pitagorina teorema | a^2+b^2=c^2
Heronov obrazac, površina trougla | P=\sqrt{s\left(s-a\right)\left(s-b\right)\left(s-c\right)},\;s=\frac{a+b+c}{2}
Površina i obim kruga | P=r^2\pi,\;O=2r\pi
Zapremina i površina lopte | V=\frac{4}{3}r^3\pi,\;P=4r^2\pi
# Limesi
Limes sinus x kroz x | \lim_{x\to0}\frac{\sin x}{x}=1
Limes tangens x kroz x | \lim_{x\to0}\frac{\tg x}{x}=1
Limes sa kosinusom | \lim_{x\to0}\frac{1-\cos x}{x^2}=\frac{1}{2}
Limes arkus sinus | \lim_{x\to0}\frac{\arcsin x}{x}=1
Broj e, limes niza | \lim_{n\to\infty}\left(1+\frac{1}{n}\right)^n=e
Broj e, limes funkcije | \lim_{x\to0}\left(1+x\right)^{\frac{1}{x}}=e
Limes sa logaritmom | \lim_{x\to0}\frac{\ln\left(1+x\right)}{x}=1
Limes sa eksponencijalnom funkcijom | \lim_{x\to0}\frac{e^x-1}{x}=1
Limes a na x | \lim_{x\to0}\frac{a^x-1}{x}=\ln a,\;a>0
Limes sa stepenom | \lim_{x\to0}\frac{\left(1+x\right)^{\alpha}-1}{x}=\alpha
Limes n-tog korena iz n | \lim_{n\to\infty}\sqrt[n]{n}=1
Lopitalovo pravilo, za 0/0 ili ∞/∞, ako desni limes postoji | \lim_{x\to a}\frac{f\left(x\right)}{g\left(x\right)}=\lim_{x\to a}\frac{f'\left(x\right)}{g'\left(x\right)}
Štolcova teorema, limes niza, kad bₙ raste u beskonačnost i desni limes postoji | \lim_{n\to\infty}\frac{a_n}{b_n}=\lim_{n\to\infty}\frac{a_{n+1}-a_n}{b_{n+1}-b_n}
Definicija limesa niza | \left(\forall\varepsilon>0\right)\left(\exists n_0\in\mathbb{N}\right)\left(\forall n\ge n_0\right)\left|a_n-L\right|<\varepsilon
# Izvodi
Definicija izvoda | f'\left(x\right)=\lim_{h\to0}\frac{f\left(x+h\right)-f\left(x\right)}{h}
Izvod stepena | \left(x^n\right)'=nx^{n-1}
Izvod korena | \left(\sqrt{x}\right)'=\frac{1}{2\sqrt{x}}
Izvod sinusa | \left(\sin x\right)'=\cos x
Izvod kosinusa | \left(\cos x\right)'=-\sin x
Izvod tangensa | \left(\tg x\right)'=\frac{1}{\cos^2x}
Izvod kotangensa | \left(\ctg x\right)'=-\frac{1}{\sin^2x}
Izvod eksponencijalne funkcije | \left(e^x\right)'=e^x
Izvod a na x | \left(a^x\right)'=a^x\ln a
Izvod prirodnog logaritma | \left(\ln x\right)'=\frac{1}{x}
Izvod logaritma | \left(\log_a x\right)'=\frac{1}{x\ln a}
Izvod arkus sinusa | \left(\arcsin x\right)'=\frac{1}{\sqrt{1-x^2}}
Izvod arkus kosinusa | \left(\arccos x\right)'=-\frac{1}{\sqrt{1-x^2}}
Izvod arkus tangensa | \left(\arctg x\right)'=\frac{1}{1+x^2}
Izvod hiperboličkog sinusa | \left(\sinh x\right)'=\cosh x
Izvod hiperboličkog kosinusa | \left(\cosh x\right)'=\sinh x
Izvod proizvoda | \left(u\cdot v\right)'=u'v+uv'
Izvod količnika | \left(\frac{u}{v}\right)'=\frac{u'v-uv'}{v^2}
Izvod složene funkcije | \left(f\left(g\left(x\right)\right)\right)'=f'\left(g\left(x\right)\right)\cdot g'\left(x\right)
Izvod inverzne funkcije, y = f(x) | \left(f^{-1}\right)'\left(y\right)=\frac{1}{f'\left(x\right)}
Jednačina tangente na grafik | y-f\left(x_0\right)=f'\left(x_0\right)\left(x-x_0\right)
Jednačina normale na grafik | y-f\left(x_0\right)=-\frac{1}{f'\left(x_0\right)}\left(x-x_0\right)
Lagranžova teorema o srednjoj vrednosti | f'\left(c\right)=\frac{f\left(b\right)-f\left(a\right)}{b-a}
Lajbnicova formula, n-ti izvod proizvoda | \left(u\cdot v\right)^{\left(n\right)}=\sum_{k=0}^{n}\binom{n}{k}u^{\left(n-k\right)}v^{\left(k\right)}
# Integrali
Integral stepena | \int x^n\,dx=\frac{x^{n+1}}{n+1}+C,\;n\ne-1
Integral 1 kroz x, logaritam | \int\frac{dx}{x}=\ln\left|x\right|+C
Integral sinusa | \int\sin x\,dx=-\cos x+C
Integral kosinusa | \int\cos x\,dx=\sin x+C
Integral tangensa | \int\tg x\,dx=-\ln\left|\cos x\right|+C
Integral kotangensa | \int\ctg x\,dx=\ln\left|\sin x\right|+C
Integral 1 kroz kosinus na kvadrat | \int\frac{dx}{\cos^2x}=\tg x+C
Integral 1 kroz sinus na kvadrat | \int\frac{dx}{\sin^2x}=-\ctg x+C
Integral kvadrata sinusa | \int\sin^2x\,dx=\frac{x}{2}-\frac{\sin2x}{4}+C
Integral kvadrata kosinusa | \int\cos^2x\,dx=\frac{x}{2}+\frac{\sin2x}{4}+C
Integral 1 kroz sinus | \int\frac{dx}{\sin x}=\ln\left|\tg\frac{x}{2}\right|+C
Integral eksponencijalne funkcije | \int e^x\,dx=e^x+C
Integral a na x | \int a^x\,dx=\frac{a^x}{\ln a}+C
Integral logaritma | \int\ln x\,dx=x\ln x-x+C
Integral koji daje arkus tangens | \int\frac{dx}{x^2+a^2}=\frac{1}{a}\arctg\frac{x}{a}+C
Integral koji daje arkus sinus | \int\frac{dx}{\sqrt{a^2-x^2}}=\arcsin\frac{x}{a}+C,\;a>0
Integral razlike kvadrata | \int\frac{dx}{x^2-a^2}=\frac{1}{2a}\ln\left|\frac{x-a}{x+a}\right|+C
Integral sa korenom, dugi logaritam | \int\frac{dx}{\sqrt{x^2+a^2}}=\ln\left|x+\sqrt{x^2+a^2}\right|+C
Integral korena a na kvadrat minus x na kvadrat | \int\sqrt{a^2-x^2}\,dx=\frac{x}{2}\sqrt{a^2-x^2}+\frac{a^2}{2}\arcsin\frac{x}{a}+C,\;a>0
Integral eksponencijalne funkcije i sinusa | \int e^{ax}\sin bx\,dx=\frac{e^{ax}\left(a\sin bx-b\cos bx\right)}{a^2+b^2}+C
Integral eksponencijalne funkcije i kosinusa | \int e^{ax}\cos bx\,dx=\frac{e^{ax}\left(a\cos bx+b\sin bx\right)}{a^2+b^2}+C
Parcijalna integracija | \int u\,dv=uv-\int v\,du
Njutn-Lajbnicova formula, određeni integral | \int_{a}^{b}f\left(x\right)dx=F\left(b\right)-F\left(a\right)
Površina između krivih | P=\int_{a}^{b}\left|f\left(x\right)-g\left(x\right)\right|dx
Dužina luka krive | l=\int_{a}^{b}\sqrt{1+\left(f'\left(x\right)\right)^2}\,dx
Zapremina obrtnog tela | V=\pi\int_{a}^{b}f^2\left(x\right)dx
Površina obrtnog tela, omotač | P=2\pi\int_{a}^{b}\left|f\left(x\right)\right|\sqrt{1+\left(f'\left(x\right)\right)^2}\,dx
# Redovi i Tejlor
Tejlorova formula, razvoj u red | f\left(x\right)=\sum_{n=0}^{\infty}\frac{f^{\left(n\right)}\left(a\right)}{n!}\left(x-a\right)^n
Maklorenov razvoj e na x | e^x=\sum_{n=0}^{\infty}\frac{x^n}{n!}
Maklorenov razvoj sinusa, red | \sin x=\sum_{n=0}^{\infty}\frac{\left(-1\right)^nx^{2n+1}}{\left(2n+1\right)!}
Maklorenov razvoj kosinusa, red | \cos x=\sum_{n=0}^{\infty}\frac{\left(-1\right)^nx^{2n}}{\left(2n\right)!}
Prvi članovi razvoja sinusa | \sin x=x-\frac{x^3}{6}+\frac{x^5}{120}-\cdots
Prvi članovi razvoja kosinusa | \cos x=1-\frac{x^2}{2}+\frac{x^4}{24}-\cdots
Maklorenov razvoj logaritma | \ln\left(1+x\right)=\sum_{n=1}^{\infty}\frac{\left(-1\right)^{n+1}x^n}{n},\;-1<x\le1
Maklorenov razvoj arkus tangensa | \arctg x=\sum_{n=0}^{\infty}\frac{\left(-1\right)^nx^{2n+1}}{2n+1},\;\left|x\right|\le1
Binomni red | \left(1+x\right)^{\alpha}=\sum_{n=0}^{\infty}\binom{\alpha}{n}x^n,\;\left|x\right|<1
Zbir recipročnih kvadrata, Bazelski problem | \sum_{n=1}^{\infty}\frac{1}{n^2}=\frac{\pi^2}{6}
Dalamberov kriterijum konvergencije reda | \lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|<1\Rightarrow\sum a_n\text{ konvergira}
Košijev koreni kriterijum konvergencije reda | \lim_{n\to\infty}\sqrt[n]{\left|a_n\right|}<1\Rightarrow\sum a_n\text{ konvergira}
# Diferencijalne jednačine
Razdvajanje promenljivih | \frac{dy}{dx}=f\left(x\right)g\left(y\right)\Rightarrow\int\frac{dy}{g\left(y\right)}=\int f\left(x\right)dx
Linearna jednačina prvog reda | y'+p\left(x\right)y=q\left(x\right)\Rightarrow y=e^{-\int p\,dx}\left(C+\int q\,e^{\int p\,dx}dx\right)
Karakteristična jednačina, drugi red | y''+py'+qy=0\Rightarrow r^2+pr+q=0
Rešenje za različite realne korene | y=C_1e^{r_1x}+C_2e^{r_2x}
Rešenje za dvostruki koren | y=\left(C_1+C_2x\right)e^{rx}
Rešenje za kompleksne korene, sinus i kosinus | r=\alpha\pm i\beta\Rightarrow y=e^{\alpha x}\left(C_1\cos\beta x+C_2\sin\beta x\right)
# Skupovi i strukture
De Morganov zakon za skupove, unija | \overline{A\cup B}=\overline{A}\cap\overline{B}
De Morganov zakon za skupove, presek | \overline{A\cap B}=\overline{A}\cup\overline{B}
Broj elemenata unije | \left|A\cup B\right|=\left|A\right|+\left|B\right|-\left|A\cap B\right|
Kontrapozicija | \left(p\Rightarrow q\right)\Leftrightarrow\left(\neg q\Rightarrow\neg p\right)
Implikacija preko disjunkcije | \left(p\Rightarrow q\right)\Leftrightarrow\left(\neg p\lor q\right)
De Morganov zakon u logici, konjunkcija | \neg\left(p\land q\right)\Leftrightarrow\left(\neg p\lor\neg q\right)
De Morganov zakon u logici, disjunkcija | \neg\left(p\lor q\right)\Leftrightarrow\left(\neg p\land\neg q\right)
Asocijativnost, grupa | \left(\forall a,b,c\in G\right)\;\left(a\circ b\right)\circ c=a\circ\left(b\circ c\right)
Neutralni element, grupa | \left(\exists e\in G\right)\left(\forall a\in G\right)\;a\circ e=e\circ a=a
Inverzni element, grupa | \left(\forall a\in G\right)\left(\exists a'\in G\right)\;a\circ a'=a'\circ a=e
Komutativnost, Abelova grupa | \left(\forall a,b\in G\right)\;a\circ b=b\circ a
# Mehanika
Brzina kao izvod puta | v=\frac{dx}{dt}
Ubrzanje kao izvod brzine | a=\frac{dv}{dt}=\frac{d^2x}{dt^2}
Ravnomerno ubrzano kretanje, brzina | v=v_0+at
Ravnomerno ubrzano kretanje, put | x=x_0+v_0t+\frac{at^2}{2}
Ravnomerno ubrzano kretanje bez vremena | v^2=v_0^2+2a\left(x-x_0\right)
Kosi hitac, domet, sinus | D=\frac{v_0^2\sin2\alpha}{g}
Kosi hitac, najveća visina, sinus | H=\frac{v_0^2\sin^2\alpha}{2g}
Normalno, centripetalno ubrzanje | a_n=\frac{v^2}{r}=\omega^2r
Ugaona i linijska brzina | v=\omega r
Drugi Njutnov zakon, sila | \vec{F}=m\vec{a}
Drugi Njutnov zakon preko impulsa | \vec{F}=\frac{d\vec{p}}{dt}
Impuls, količina kretanja | \vec{p}=m\vec{v}
Sila trenja | F_{tr}=\mu N
Kretanje niz strmu ravan sa trenjem, sinus i kosinus | a=g\left(\sin\alpha-\mu\cos\alpha\right)
Rad sile, kosinus | A=\vec{F}\cdot\vec{s}=Fs\cos\alpha
Rad promenljive sile, integral | A=\int_{x_1}^{x_2}F\left(x\right)dx
Snaga | P=\frac{dA}{dt}=\vec{F}\cdot\vec{v}
Kinetička energija | E_k=\frac{mv^2}{2}
Potencijalna energija u polju Zemlje | E_p=mgh
Potencijalna energija opruge | E_p=\frac{kx^2}{2}
Zakon održanja mehaničke energije | E_{k1}+E_{p1}=E_{k2}+E_{p2}
Njutnov zakon gravitacije | F=G\frac{m_1m_2}{r^2}
Moment sile | \vec{M}=\vec{r}\times\vec{F}
Moment sile, sinus ugla | M=rF\sin\alpha
Moment impulsa | \vec{L}=\vec{r}\times\vec{p}=I\vec{\omega}
Osnovni zakon rotacije, moment inercije | M=I\alpha
Kinetička energija rotacije | E_{k}=\frac{I\omega^2}{2}
Štajnerova teorema, moment inercije | I=I_{cm}+md^2
Moment inercije diska | I=\frac{1}{2}mr^2
Moment inercije pune lopte | I=\frac{2}{5}mr^2
Moment inercije štapa kroz centar | I=\frac{1}{12}ml^2
# Oscilacije i talasi
Hukov zakon, sila opruge | F=-kx
Jednačina linearnog harmonijskog oscilatora | \ddot{x}+\omega_0^2x=0
Harmonijske oscilacije, položaj, sinus | x\left(t\right)=x_0\sin\left(\omega_0t+\varphi\right)
Harmonijske oscilacije, brzina, kosinus | \dot{x}\left(t\right)=\omega_0x_0\cos\left(\omega_0t+\varphi\right)
Sopstvena učestanost opruge | \omega_0=\sqrt{\frac{k}{m}}
Period oscilovanja opruge | T=2\pi\sqrt{\frac{m}{k}}
Period matematičkog klatna | T=2\pi\sqrt{\frac{l}{g}}
Period fizičkog klatna | T=2\pi\sqrt{\frac{I}{mgd}}
Period, frekvencija i kružna učestanost | \omega=2\pi f=\frac{2\pi}{T}
Ukupna energija oscilatora | E=\frac{1}{2}kx_0^2=\frac{1}{2}m\omega_0^2x_0^2
Prigušene oscilacije, jednačina | \ddot{x}+2\alpha\dot{x}+\omega_0^2x=0,\;\alpha=\frac{b}{2m}
Prigušene oscilacije, rešenje, sinus | x\left(t\right)=x_0e^{-\alpha t}\sin\left(\omega t+\varphi\right),\;\omega=\sqrt{\omega_0^2-\alpha^2}
Logaritamski dekrement | \delta=\ln\frac{x\left(t\right)}{x\left(t+T\right)}=\alpha T
Prinudne oscilacije, amplituda, rezonancija | A=\frac{F_0/m}{\sqrt{\left(\omega_0^2-\omega^2\right)^2+4\alpha^2\omega^2}}
Fazni dijagram oscilatora, elipsa | \frac{x^2}{x_0^2}+\frac{\dot{x}^2}{\omega_0^2x_0^2}=1
Brzina talasa | v=\lambda f
Ravanski progresivni talas, sinus | y\left(x,t\right)=A\sin\left(\omega t-kx\right),\;k=\frac{2\pi}{\lambda}
Talasna jednačina | \frac{\partial^2y}{\partial t^2}=v^2\frac{\partial^2y}{\partial x^2}
Stojeći talas, sinus i kosinus | y=2A\sin kx\cos\omega t
Doplerov efekat | f'=f\frac{c\pm v_p}{c\mp v_i}
Snelov zakon prelamanja svetlosti, sinus | n_1\sin\alpha=n_2\sin\beta
# Toplota i fluidi
Jednačina idealnog gasa | pV=nRT
Prvi princip termodinamike, A je rad koji gas izvrši | Q=\Delta U+A
Količina toplote | Q=mc\Delta T
Koeficijent iskorišćenja Karnoovog ciklusa, T₂ je hladniji rezervoar | \eta=1-\frac{T_2}{T_1}
Hidrostatički pritisak | p=\rho gh
Arhimedov zakon, sila potiska | F_p=\rho gV
Jednačina kontinuiteta | S_1v_1=S_2v_2
Bernulijeva jednačina, fluid | p+\frac{\rho v^2}{2}+\rho gh=\text{const}
# Elektricitet i magnetizam
Kulonov zakon | F=\frac{1}{4\pi\varepsilon_0}\frac{\left|q_1q_2\right|}{r^2}
Električno polje tačkastog naelektrisanja | E=\frac{1}{4\pi\varepsilon_0}\frac{q}{r^2}
Potencijal tačkastog naelektrisanja | V=\frac{1}{4\pi\varepsilon_0}\frac{q}{r}
Napon i električno polje | U_{AB}=\int_{A}^{B}\vec{E}\cdot d\vec{l}
Gausov zakon | \oint\vec{E}\cdot d\vec{S}=\frac{Q}{\varepsilon_0}
Jačina struje | I=\frac{dQ}{dt}
Lorencova sila | \vec{F}=q\left(\vec{E}+\vec{v}\times\vec{B}\right)
Amperova sila, sinus | F=BIl\sin\alpha
Amperov zakon | \oint\vec{B}\cdot d\vec{l}=\mu_0I
Bio-Savarov zakon | d\vec{B}=\frac{\mu_0}{4\pi}\frac{I\,d\vec{l}\times\vec{r}}{r^3}
Magnetsko polje pravog provodnika | B=\frac{\mu_0I}{2\pi r}
Magnetski fluks, kosinus | \Phi=BS\cos\alpha
Faradejev zakon indukcije | e=-\frac{d\Phi}{dt}
# Električna kola
Omov zakon | U=I\cdot R
Otpornost provodnika | R=\rho\frac{l}{S}
Prvi Kirhofov zakon, struje | \sum_{k}I_k=0
Drugi Kirhofov zakon, naponi | \sum_{k}U_k=0
Redna veza otpornika | R_e=R_1+R_2+\cdots+R_n
Paralelna veza otpornika | \frac{1}{R_e}=\frac{1}{R_1}+\frac{1}{R_2}+\cdots+\frac{1}{R_n}
Paralelna veza dva otpornika | R_1\parallel R_2=\frac{R_1R_2}{R_1+R_2}
Razdelnik napona | U_2=U\frac{R_2}{R_1+R_2}
Razdelnik struje, strujni | I_1=I\frac{R_2}{R_1+R_2}
Snaga otpornika, Džulov zakon | P=UI=I^2R=\frac{U^2}{R}
Tevenenova teorema, ekvivalentni otpor | R_T=\frac{U_{oc}}{I_{sc}}
Nortonov i Tevenenov ekvivalent | I_N=\frac{E_T}{R_T}
Prenos maksimalne snage | R_p=R_T\Rightarrow P_{max}=\frac{E_T^2}{4R_T}
Transformacija trougao u zvezdu | R_1=\frac{R_{12}R_{31}}{R_{12}+R_{23}+R_{31}}
Transformacija zvezda u trougao | R_{12}=R_1+R_2+\frac{R_1R_2}{R_3}
Kapacitivnost kondenzatora | C=\frac{Q}{U}
Pločasti kondenzator | C=\varepsilon\frac{S}{d}
Struja kondenzatora | i=C\frac{du}{dt}
Energija kondenzatora | W=\frac{1}{2}CU^2
Redna veza kondenzatora | \frac{1}{C_e}=\frac{1}{C_1}+\frac{1}{C_2}
Paralelna veza kondenzatora | C_e=C_1+C_2
Napon kalema | u=L\frac{di}{dt}
Energija kalema | W=\frac{1}{2}LI^2
Punjenje kondenzatora, RC kolo | u_C\left(t\right)=E\left(1-e^{-\frac{t}{RC}}\right)
Pražnjenje kondenzatora, RC kolo | u_C\left(t\right)=U_0e^{-\frac{t}{RC}}
Uspostavljanje struje, RL kolo | i_L\left(t\right)=\frac{E}{R}\left(1-e^{-\frac{R}{L}t}\right)
Vremenska konstanta RC i RL | \tau_{RC}=RC,\;\tau_{RL}=\frac{L}{R}
Naizmenični napon, sinus | u\left(t\right)=U_m\sin\left(\omega t+\theta\right)
Efektivna vrednost sinusnog napona | U_{ef}=\frac{U_m}{\sqrt{2}}
Impedansa kalema | \underline{Z}_L=j\omega L
Impedansa kondenzatora | \underline{Z}_C=\frac{1}{j\omega C}
Impedansa rednog RLC kola | \underline{Z}=R+j\left(\omega L-\frac{1}{\omega C}\right)
Moduo impedanse RLC kola | Z=\sqrt{R^2+\left(\omega L-\frac{1}{\omega C}\right)^2}
Rezonantna učestanost, LC kolo | \omega_0=\frac{1}{\sqrt{LC}}
Faktor dobrote rednog RLC kola | Q=\frac{\omega_0L}{R}
Aktivna snaga, kosinus | P=UI\cos\varphi
Reaktivna snaga, sinus | Q=UI\sin\varphi
Prividna snaga | S=UI=\sqrt{P^2+Q^2}
# Elektronika
Struja diode, Šoklijeva jednačina | I_D=I_S\left(e^{\frac{U_D}{nU_T}}-1\right)
Termički napon na sobnoj temperaturi | U_T=\frac{kT}{q}\approx26\,\mathrm{mV}
Dinamička otpornost diode | r_d=\frac{nU_T}{I_D}
Bipolarni tranzistor, struje | I_E=I_C+I_B
Bipolarni tranzistor, strujno pojačanje | I_C=\beta I_B
Alfa i beta tranzistora | \alpha=\frac{\beta}{\beta+1}
Transkonduktansa bipolarnog tranzistora | g_m=\frac{I_C}{U_T}
Ulazna otpornost bipolarnog tranzistora | r_{\pi}=\frac{\beta}{g_m}
MOS tranzistor, struja u zasićenju | I_D=\frac{1}{2}\mu_nC_{ox}\frac{W}{L}\left(U_{GS}-U_t\right)^2
MOS tranzistor, struja u triodnoj oblasti | I_D=\mu_nC_{ox}\frac{W}{L}\left(\left(U_{GS}-U_t\right)U_{DS}-\frac{U_{DS}^2}{2}\right)
Transkonduktansa MOS tranzistora | g_m=\frac{2I_D}{U_{GS}-U_t}
Invertujući pojačavač, operacioni | A=-\frac{R_2}{R_1}
Neinvertujući pojačavač, operacioni | A=1+\frac{R_2}{R_1}
Pojačanje u decibelima | A_{dB}=20\log\left|A\right|
Granična učestanost RC filtra | f_g=\frac{1}{2\pi RC}
Srednja vrednost signala | U_{sr}=\frac{1}{T}\int_{0}^{T}u\left(t\right)dt
Efektivna vrednost signala | U_{ef}=\sqrt{\frac{1}{T}\int_{0}^{T}u^2\left(t\right)dt}
# Logička algebra
De Morganov zakon, ILI | \overline{A+B}=\overline{A}\cdot\overline{B}
De Morganov zakon, I | \overline{A\cdot B}=\overline{A}+\overline{B}
Apsorpcija | A+A\cdot B=A
Apsorpcija sa komplementom | A+\overline{A}\cdot B=A+B
Isključivo ILI, XOR | A\oplus B=A\cdot\overline{B}+\overline{A}\cdot B
Komplement | A+\overline{A}=1,\;A\cdot\overline{A}=0
Distributivnost u logici | A+B\cdot C=\left(A+B\right)\cdot\left(A+C\right)
`.replace(/\\(arctg|ctg|tg)(?![a-zA-Z])/g,'\\operatorname{$1}');
