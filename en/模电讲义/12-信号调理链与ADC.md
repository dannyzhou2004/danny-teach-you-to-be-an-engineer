# Lesson 12　The Signal-Conditioning Chain and the ADC (sensor → amplifier → filter → ADC)

> Want to see how the devices work inside: Game Analog Electronics Chapter 19, The Signal-Conditioning Chain and the ADC ../网页源码/电子过山车/index.html#ch19 (a signal too small to fill the range, amplifying to full scale, bits and LSBs, filtering out 50 Hz, sampling folding 900 Hz into 100 Hz, a reference that drifts a little and shifts the codes — built up step by step)
> Exercise answers: Answers – Supplementary Notes (Supplementary Part 3)
> Connections: the instrumentation amplifier of 7.1 is the "amplification" of this chain, and the low-pass of 7.2 is the "filtering" of this chain; this lesson connects them to an ADC to form one complete chain

## The one-sentence core

To make sense of real circuits, 90% of the analog part is just one chain: **sensor → instrumentation amplifier → low-pass filter → ADC**. Each stage does one job: amplification lets the signal "fill the range", filtering keeps interference "out", and the ADC turns voltage into codes; **the codes can only be as accurate as the weakest link in the chain**.

## What you should be able to do after this lesson

- State what each of the four stages of the signal-conditioning chain solves, and why the order is what it is
- Calculate the gain from full scale and the LSB from the number of bits, and refer both back to the sensor
- Calculate the attenuation of 50 Hz interference by a first- / second-order low-pass
- Explain clearly why "too low a sampling rate produces false frequencies", and calculate the aliased frequency
- Calculate the code error caused by reference-voltage drift
- (Optional) Explain why a 4–20 mA current loop is immune to interference; know the R-2R DAC and the RS-485 differential bus

## Review of the previous lesson (close your notes first, answer on paper; answers at the end of this note)

1. Instrumentation amplifier gain formula G = 1 + 50 kΩ/R_G. For G = 100, what is R_G? Why can the gain be adjusted by changing only one resistor?
2. First-order RC low-pass, R = 16 kΩ, C = 1 µF — approximately what is the cutoff frequency? At 5 times the cutoff frequency, by what factor has the gain fallen?
3. An op-amp with GBW = 1 MHz is connected as an amplifier with a closed-loop gain of 100 — approximately what is the −3 dB bandwidth?

---

## 1. Why we need this chain

> **Why we need it**: Connecting a sensor directly to a microcontroller reads almost nothing: a weighing bridge has a full-scale output of only 10 mV, while the ADC wants 0–3.3 V; the sensor lines also carry superimposed 50 Hz mains interference; and the ADC itself can "misread" high-frequency signals.
> **What it does**: Step by step, turns the "sensor signal" into a signal "the ADC is happy to eat, and can eat accurately"; this conditioning process is called signal conditioning.
> **In engineering**: Everyday: the string of circuits between sensor and display reading in electronic scales and thermometers; industrial: load-cell and transmitter front ends, PLC analog input modules, data-acquisition cards — open one up and almost all of them contain this chain.

**The same example throughout this lesson — a (bridge) load cell**:

```
Sensor: sensitivity 2 mV/V, excitation 5 V → full-scale output 10 mV
ADC: 12-bit, input range 0–3.3 V, 1 LSB = 3.3 V / 4096 ≈ 0.806 mV
Gain: 330 (10 mV × 330 = 3.3 V, exactly full scale)
Interference: 50 Hz mains, 5 mV (referred to the sensor, i.e. compared with the 10 mV full-scale signal)
Low-pass: RC, cutoff frequency 10 Hz (R = 15.9 kΩ, C = 1 µF)
```

```
Sensor ──(0–10 mV)──> instrumentation amp ×330 ──(0–3.3 V)──> low-pass 10 Hz ──> 12-bit ADC ──> codes 0–4095
```

> Why amplify first and filter afterwards? Before amplification the signal is only at the millivolt level and is most vulnerable to being dragged down by the following circuitry; after amplifying first, the filter's resistors and capacitors can "overpower" the noise of the following ADC. This lesson follows that order; real boards also often put a very simple RC at the very front to remove high-frequency RF interference, which we do not go into here.

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 2. Signal too small: without amplification it uses only 0.3% of the ADC range

> **Why we need it**: First see what happens "with no conditioning"; only then do you see why amplification cannot be skipped.
> **What it does**: Work out "what fraction of the ADC range the signal occupies", and you know how many times more gain is needed.
> **In engineering**: Everyday: the sensor signal of an electronic scale is measured in millivolts — without amplification you cannot tell light from heavy at all; industrial: amplifying is the first thing done before load-cell or thermocouple signals enter a PLC or acquisition card.

Full-scale signal 10 mV, ADC range 3.3 V:

```
Fraction of range = 10 mV / 3300 mV ≈ 0.30 %
Code at full scale = 10 mV / 0.806 mV ≈ 12.4 → only about 12 codes
```

Over the whole 0–10 mV range the ADC can only produce about a dozen different codes, 0–12. If this is a 5 kg scale, each code corresponds to 5000 g / 12.4 ≈ **400 g** — not even enough to tell one apple from another.

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 3. Amplifying to full scale: an instrumentation amplifier, gain 330

> **Why we need it**: To turn 10 mV into 3.3 V requires a gain of 330; and a bridge sensor outputs **the difference between two wires**, both of which also carry the same common-mode voltage (the instrumentation amplifier of 7.1 is exactly for this).
> **What it does**: An instrumentation amplifier amplifies only the difference between the two wires and not the common mode, and its gain is set by a single R_G; once the signal is amplified to just fill the ADC range, each code represents a far smaller signal.
> **In engineering**: Everyday: electronic scales, ECG electrode signal amplification; industrial: the first stage of load-cell, thermocouple, data-acquisition and transmitter front ends is always an integrated instrumentation amplifier.

Using the integrated instrumentation amplifier formula from 7.1, G = 1 + 50 kΩ/R_G:

(Using the formula of an instrumentation amplifier like the INA128 as the example; the AD620 family uses 49.4 kΩ, so change the coefficient when changing the part. The 5 kg range, noise, and other numbers are illustrative parameters.)

```
G = 330 → R_G = 50 kΩ / (330 − 1) = 152 Ω
(Standard value 152 Ω: G = 1 + 50000/152 = 329.9 ≈ 330 ✓)
Full-scale output = 10 mV × 330 = 3.3 V → code 4095 (full scale)
```

- Compare with Section 2: for the same 5 kg scale, after amplification full scale spans 4095 codes, and each code corresponds to 5000 g / 4095 ≈ **1.2 g** — about 330 times better than without amplification (400 g)
- **Bandwidth check**: with a gain-bandwidth product GBW = 1 MHz, a gain of 330 gives a bandwidth of about 1 MHz / 330 ≈ **3 kHz**; the weighing signal is only a few Hz, so this is more than enough
- **Leave margin**: this lesson uses 330 to make the "exactly full scale" arithmetic convenient. A real circuit should leave about 10% margin, because the sensor has zero offset (a few mV of output even at no load), which after ×330 becomes a hundred-odd millivolts of offset at zero — otherwise the output clips at full load (see Common mistake 3)

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 4. Quantization and resolution: the LSB is the ADC's "smallest division"

> **Why we need it**: An ADC does not measure voltage continuously; it cuts 0–3.3 V into equal steps and assigns a code to each; you need a number that describes "how fine the divisions are".
> **What it does**: The number of bits N cuts the range into 2^N parts, one part being 1 LSB = V_ref / 2^N; the smaller the LSB, the smaller the voltage change that can be resolved. Divide by the gain and you have the smallest change resolvable at the sensor.
> **In engineering**: Everyday: phone recording, thermometers displaying to one decimal place — behind them is a choice of resolution; industrial: the "12-bit / 16-bit resolution" in PLC analog input module specifications.

```
1 LSB = V_ref / 2^N
Referred to the sensor = 1 LSB / gain
```

| Bits | Codes 2^N | 1 LSB (at the ADC) | Referred to the sensor (÷330) | Per code on a 5 kg scale |
|---|---|---|---|---|
| 8 | 256 | 12.9 mV | 39.1 µV | 19.5 g |
| 10 | 1024 | 3.22 mV | 9.77 µV | 4.9 g |
| **12** | **4096** | **0.806 mV** | **2.44 µV** | **1.22 g** |
| 16 | 65536 | 0.0504 mV | 0.153 µV | 0.076 g |

Each extra bit halves the step size; but — **fine steps do not mean accurate measurement**. The sensor itself has noise, the reference voltage drifts, and no matter how many bits you have, the lowest few bits are only recording noise (see Section 7 and Common mistake 1).

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 5. Filtering out 50 Hz interference

> **Why we need it**: The mains induces 50 Hz interference on the sensor lines; referred to the sensor it is 5 mV, half of the 10 mV full-scale signal; after ×330 it is a 1.65 V "wave", while full scale is only 3.3 V — the signal is drowned and may even clip.
> **What it does**: The weighing signal changes slowly (below a few Hz), and 50 Hz is more than 5 times that; a low-pass attenuates components above 10 Hz in proportion, leaving only the slowly changing weight.
> **In engineering**: Everyday: electronic scale readings "jump"; filtering is what steadies them; industrial: the anti-aliasing filter in front of an ADC, removing mains interference from sensor signals — every data-acquisition card and PLC analog input has one.

RC low-pass: f_0 = 1/(2πRC) = 1/(2π × 15.9 kΩ × 1 µF) ≈ **10 Hz**.

**First order** (the formula from 7.2): |A| = 1/√(1 + (f/f_0)²)

```
f = 50 Hz, f/f_0 = 5: |A| = 1/√(1 + 25) = 0.196 (−14.1 dB)
5 mV × 0.196 = 0.98 mV (at the sensor)
At the amplifier output: 5 mV × 330 = 1.65 V → after the first-order filter, 0.32 V (equivalent to about 400 codes of jitter)
```

**Second-order Butterworth** (the Sallen-Key of 7.2, same f_0 = 10 Hz): |A| = 1/√(1 + (f/f_0)⁴)

```
|A| = 1/√(1 + 625) = 0.040 (−28.0 dB)
5 mV × 0.040 = 0.20 mV; at the output 66 mV (equivalent to about 82 codes)
```

**Conclusion**: A first-order low-pass reduces the 50 Hz interference only to about 1/5, leaving 0.98 mV (nearly 10% of full scale) — **not enough**; the second order reduces it to about 1/25, leaving around 2%, and on top of that **digital averaging** is needed to wipe out the remaining jitter. Real weighing instruments generally combine "second-order or higher analog filtering + digital filtering".

**The price — slower response**: the RC time constant is τ = RC = 15.9 kΩ × 1 µF = 15.9 ms; after placing a weight, waiting for the output to settle within 1 LSB takes τ × ln 4096 ≈ 8.3τ ≈ **0.13 s**. The harder the filtering, the slower the reading settles — one reason the "stable" lamp on a weighing instrument takes a moment to come on.

> Why choose f_0 = 10 Hz and not 1 Hz? 1 Hz would attenuate 50 Hz harder, but the settling time becomes 1.3 s, which users will not put up with. Filtering is always a compromise between "clean" and "fast".

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 6. Sampling and anti-aliasing: why 900 Hz becomes 100 Hz

> **Why we need it**: An ADC does not look at the signal continuously; it "takes a photo" (samples) at intervals. If the photos are too slow, it is like watching a fast-spinning wheel that appears to turn slowly backwards — fast changes get "mistaken" for slow ones.
> **What it does**: The highest frequency that a sampling rate f_s can faithfully reproduce is f_s/2 (the Nyquist frequency); components above it do not disappear — they **fold** down to low frequencies and become false low-frequency signals that can never be separated afterwards. So they must be removed with an analog low-pass **before** sampling; that filter is called an anti-aliasing filter.
> **In engineering**: Everyday: in front of the ADC in recording equipment and digital audio devices; industrial: anti-aliasing low-pass filters in front of ADCs in data-acquisition cards and PLC analog input modules, vibration measurement instruments.

**Sampling rate f_s = 1 kHz**, Nyquist frequency f_s/2 = 500 Hz. A 900 Hz signal (above 500 Hz) is sampled:

```
Aliased frequency = | 900 − 1000 | = 100 Hz
(Folding rule: |f − k·f_s|, with k chosen so the result falls between 0 and f_s/2)
```

We can check: sin(2π × 900 × n/1000) = −sin(2π × 100 × n/1000), so the value at every sampling point is **identical** (up to a minus sign); the ADC therefore sees a 100 Hz signal, and the digital circuitry has no way to tell that it was originally 900 Hz.

**How hard must anti-aliasing work**: suppose the 900 Hz interference is 5 mV (at the sensor), and the target is to push it below 1 LSB (2.44 µV at the sensor):

```
First order (f_0 = 10 Hz, f/f_0 = 90 at 900 Hz): |A| = 1/√(1 + 90²) = 0.0111 (−39 dB)
  → 5 mV × 0.0111 = 55.6 µV ≈ 23 LSB    ✗ still visible
Second order: |A| = 1/√(1 + 90⁴) = 1.23×10⁻⁴ (−78 dB)
  → 5 mV × 1.23×10⁻⁴ = 0.62 µV ≈ 0.25 LSB  ✓ below 1 LSB
```

Here the 10 Hz cutoff is far from 900 Hz, so the second order is enough; if the cutoff were raised close to f_s/2, the filter would be hard to make steep, and you would have to **raise the sampling rate** (oversampling) and then filter digitally — as also mentioned in the "Engineering perspective" of 7.2.

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 7. Reference voltage: the ADC's "ruler" itself drifts

> **Why we need it**: The ADC code = input voltage / V_ref × 2^N; it measures the **ratio** of the input to the reference. The reference is the ruler; if the ruler stretches or shrinks, all readings are wrong accordingly.
> **What it does**: Work out how much the code shifts when the reference shifts a little, and you know how accurate (and how temperature-stable) the reference must be.
> **In engineering**: Everyday: the accuracy of electronic scales and digital multimeters is ultimately limited by the reference; industrial: TL431 references in power supply modules, the on-chip reference of an ADC — temperature drift specifications matter in selection.

Full-scale code 4096 × V_in/V_ref. The reference drifts +0.1%:

```
Code = 4096 / 1.001 = 4091.9 → about 4.1 LSB too small
(1 LSB = 0.025% of full scale, so 0.1% reference drift ≈ 4 LSB)
```

**About 4 LSB** — that means with a 0.1% reference, the lowest 2 bits of a 12-bit ADC are already untrustworthy. There is another technique called **ratiometric measurement**: the bridge excitation voltage and the ADC reference come from the same supply; if the excitation drifts by 0.1%, the reference drifts by 0.1% too, so the ratio is unchanged and the errors cancel. Very common in load-cell front ends.

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 8. (Optional) 4–20 mA current loop: why long-distance transmission uses current

> **Why we need it**: A sensor may be placed tens or hundreds of metres away in the field; sending a voltage signal over a long cable has two problems: the wire resistance drops part of the voltage (the reading gets smaller), and interference induced on the wire adds directly to the voltage.
> **What it does**: Turns the signal into **current**: in a series loop the current is the same everywhere, no matter how large the wire resistance; at the receiver a 250 Ω sense resistor turns the current back into voltage: 4 mA → 1 V, 20 mA → 5 V.
> **In engineering**: Everyday: hardly ever encountered; industrial: 4–20 mA signals from sensor transmitters to PLC analog inputs, long cables from control cabinets to field instruments.

```
Sense resistor 250 Ω: 4 mA × 250 Ω = 1 V; 20 mA × 250 Ω = 5 V
```

**Compare a voltage signal over a long cable**: suppose the round-trip line resistance is 100 Ω, the receiver input resistance is 10 kΩ, and the transmitter sends 3.3 V:

```
At the receiver = 3.3 × 10000/(10000 + 100) = 3.267 V, 32.7 mV short ≈ 40 codes (12-bit)
```

In a current loop, on the other hand, the 20 mA flowing through the 100 Ω line resistance drops 2 V — large, but **the current does not change**, and the receiver still reads exactly 20 mA; as long as the supply voltage is sufficient (24 V supply, total loop resistance 250 + 100 = 350 Ω, 20 mA × 350 Ω = 7 V, plenty of headroom).

- **Why 4 and not 0**: the "live zero": the normal minimum signal is 4 mA, so the moment you read 0 mA you know the **wire is broken**, rather than "the measured value happens to be 0"
- In addition, the receiver impedance of a current loop is 250 Ω (low); induced interference voltage produces only a very small current in a low impedance, so it is strongly immune to interference
- The 1–5 V from the sense resistor must feed a 3.3 V ADC, so a further divider (e.g. ×0.66) is needed to bring 5 V down within 3.3 V

Chapter 19 of Game Analog Electronics can be followed step by step: ../网页源码/电子过山车/index.html#ch19

## 9. Basic DAC concepts and the R-2R network (brief)

> **Why we need it**: An ADC turns voltage into codes; sometimes we need the reverse — a microcontroller calculates a number and must output the corresponding voltage (adjusting volume, giving a VFD a speed reference, sending out 4–20 mA).
> **What it does**: A DAC (digital-to-analog converter) turns an N-bit code D into a voltage: V_out = V_ref × D / 2^N, 1 LSB = V_ref / 2^N — the same ruler as the ADC.
> **In engineering**: Everyday: the DAC in phones and earphones that turns digital audio back into sound; industrial: PLC analog output modules, analog speed references for VFDs.

**R-2R ladder network**: only two resistance values (R and 2R) arranged as a ladder; each bit is connected through a switch to V_ref (bit = 1) or ground (bit = 0):

```
 V_out ──●──[R]──●──[R]──●── ... ──●──[2R]── ground     (one extra 2R to ground at the far right as termination)
         │       │       │          │
        [2R]    [2R]    [2R]  ...  [2R]
         │       │       │          │
        MSB   2nd MSB  3rd MSB ...  LSB   (the lower end of each 2R goes to V_ref or ground)
```

- Looking right from any node, the equivalent resistance is always 2R; each stage **halves** the signal, so the contribution of bit k to the output is V_ref/2^k — exactly binary weighting
- Compare the inverting summing amplifier of 7.1: weights are produced by different resistances (R, 2R, 4R, 8R…); with many bits this needs a 1:2048 resistance ratio, which is impossible to realize accurately; R-2R needs only **two resistance values**, which are far easier to match — that is why it is widely used
- Numerically (4-bit, V_ref = 3.3 V, code 1011 = 11): V_out = 3.3 × 11/16 = **2.27 V** (verified with node-voltage equations; the network result agrees)
- Output resistance = R; it is usually followed by an op-amp follower for buffering

## 10. RS-485 differential long-distance links (brief)

> **Why we need it**: If digital communication uses a "single wire relative to ground" level, then over a long cable different ground potentials and superimposed interference make 0s and 1s misread. This is the same idea as the differential amplifier of Lesson 3: interference appears on both wires at once, and if you **look only at the difference between the two wires**, the interference cancels.
> **What it does**: RS-485 uses a twisted pair A, B to carry one bit: it looks at the sign and magnitude of A−B, not at the voltage relative to ground. Common specifications: a differential input above ±200 mV can be decided, common-mode range −7 V to +12 V, and distance up to 1200 m (at lower data rates).
> **In engineering**: Everyday: DMX512 stage lighting control uses RS-485; industrial: the RS-485 bus used for Modbus communication between PLCs, VFDs, and instruments is a differential bus immune to common-mode interference.

- **A 120 Ω termination resistor at each end** absorbs reflections at the ends of the line; in parallel they present 60 Ω to the bus, and with a 2 V differential driver output the current is about 2/60 ≈ 33 mA
- The twisted pair ensures that interference affects A and B "equally" (common mode), which the differential receiver cancels exactly
- Compare 4–20 mA: both serve long distance and interference immunity — one sends analog quantities as current, the other sends digital quantities differentially

---

## 11. Worked example (the whole chain end to end)

> Load cell 2 mV/V, excitation 5 V, range 5 kg; instrumentation amplifier G = 330; 12-bit ADC, 0–3.3 V; a 3 kg weight is placed on it.

- Full scale 10 mV; 3 kg is 60%: sensor output = 6.0 mV
- After amplification: 6.0 mV × 330 = **1.98 V**
- Code: 1.98 V / 3.3 V × 4096 = **2458** (2457.6, rounded)
- Resolution: 1 LSB ≈ 2.44 µV (at the sensor) ≈ **1.22 g**
- If there is 50 Hz, 5 mV interference and only a first-order 10 Hz low-pass: residual 0.98 mV → code jitter ±about 400 codes ≈ ±0.49 kg; second order gives ±about 82 codes ≈ ±0.10 kg (then rely on digital averaging)
- If the reference drifts +0.1%: the code is lower by about 2458 × 0.001 ≈ 2.5 codes ≈ 3 g (reads low)

## 12. Engineering perspective

- **Calculate the range first, then the number of bits**: the number of bits is about "how finely you can resolve after amplifying to full scale", not the more the better; first look at the sensor's own accuracy and noise, then decide the number of bits
- **Noise determines the effective number of bits**: suppose the sensor noise is 10 µV peak-to-peak and full scale is 10 mV; then the effective number of bits is about log₂(10 mV/10 µV) ≈ 10 bits; pairing that with a 16-bit ADC means the lowest 6 bits only record noise. The 10 µV in this example is an assumed number for illustration
- **Leave margin in the gain**: zero offset and temperature drift all consume range; designing for 90% of full scale is more robust than 100%
- **Put the filter before the ADC**: filtering after sampling cannot undo aliasing that has already happened
- **Resistor and capacitor selection**: use C0G/NP0 or film capacitors for filtering (same as in 7.2); use a dedicated reference IC for the reference, with low temperature drift
- **Wiring**: use twisted-pair or shielded cable for sensor signal lines; route analog ground and digital ground separately and join them at one point, to keep digital noise out of the ADC

## 13. Common mistakes (write down the wrong idea first, then why it is wrong)

1. **Wrong idea: "The more bits an ADC has, the more accurate it is."**
   Wrong. The number of bits is only "how finely the scale is marked", not "how accurate the ruler is". Accuracy is also limited by **noise** (the lowest bits jumping around), **reference-voltage drift**, and **amplifier offset**. Section 7 showed: 0.1% reference drift ≈ 4 LSB, so the lowest 2 bits of a 12-bit ADC are already untrustworthy; with a 16-bit ADC and such a reference, the lowest 6 bits are wasted.
   *Mini-question*: For a 12-bit ADC with 0.05% reference temperature drift, by how many LSBs does the full-scale code shift?
   (Game Analog Electronics Chapter 19, the "reference voltage" step: first guess how much the code shifts when the reference drifts 0.1%, then see that it is about 4 LSB.)

2. **Wrong idea: "As long as the sampling rate is high enough, there is no need to add a filter in front of the ADC."** (Or "high enough is enough".)
   Wrong. No matter how high the sampling rate, there are always higher-frequency components (interference, switching noise) above f_s/2, and they fold into false low frequencies that can never be distinguished afterwards. Anti-aliasing filtering must be done with analog circuitry **before** sampling. Section 6 showed: 900 Hz sampled at 1 kHz aliases to 100 Hz; without a filter, the ADC sees a 100 Hz signal that does not exist.
   *Mini-question*: With f_s = 1 kHz, which of these input frequencies alias to 100 Hz: 100 Hz, 400 Hz, 900 Hz, 1100 Hz?
   (Game Analog Electronics Chapter 19, the "anti-aliasing" step: first guess what frequency a 900 Hz signal becomes after sampling, then see it fold to 100 Hz.)

3. **Wrong idea: "The larger the gain the better; the bigger the signal, the easier it is to read."**
   Wrong. The ADC range is finite: a 10 mV full-scale signal amplified 330 times is just 3.3 V; amplified 400 times it is 4 V, and the part above 3.3 V is simply **clipped** (the code sticks at 4095) and that part of the signal is lost. The sensor also has zero offset, which consumes range too. The gain must be chosen so that "the largest signal plus margin just does not exceed full scale".
   *Mini-question*: Full scale 10 mV, maximum zero offset ±1 mV, ADC range 3.3 V — what is the largest gain that avoids clipping?

## Partially worked example (the first two steps are given; fill in the last two yourself; answer in "Answers – Supplementary Notes")

> Load cell: sensitivity 3 mV/V, excitation 5 V; 12-bit ADC 0–3.3 V; instrumentation amplifier G = 1 + 50 kΩ/R_G.

1. Full-scale output = 3 mV/V × 5 V = **15 mV**; 3.3 V / 15 mV = 220, so the maximum gain is 220 (exactly full scale)
2. Take gain 200 (leaving margin): R_G = 50 kΩ/(200 − 1) = **251 Ω**; full-scale output after amplification 15 mV × 200 = **3.0 V**
3. What is the full-scale code? What is 1 LSB referred to the sensor, in µV?
4. If there is 5 mV of 50 Hz interference at the sensor and a first-order 10 Hz low-pass, how many mV remain (at the sensor)? What percentage of full scale is that?

---

## Exercises (answers in "Answers – Supplementary Notes")

**19-1**　Sensor sensitivity 3 mV/V, excitation 5 V; ADC 16-bit, 0–5 V.
(a) Full-scale output and maximum gain without clipping; (b) with gain 300, R_G = ? What is the amplified full-scale voltage in V? (c) 1 LSB and the LSB referred to the sensor; (d) the sensor has +1 mV zero offset — what is the code at zero after amplification?

**19-2**　Sampling rate 2 kHz; interference at 1.7 kHz, 10 mV (at the sensor) enters.
(a) At what frequency does it appear after sampling? (b) In front of the ADC is a first-order RC with f_0 = 20 Hz: by what factor is it attenuated, and how many µV remain? (c) The target is below 2.44 µV (the 1 LSB at the sensor for a 12-bit, 3.3 V ADC with gain 330): is first order enough? What about second-order Butterworth (f_0 = 20 Hz)?

**19-3**　4–20 mA current loop, sense resistor 250 Ω; 12-bit ADC, V_ref = 5 V.
(a) What voltage and how many codes correspond to 4 mA and 20 mA? (b) Reading 2.5 V — what current in mA, and what percentage of range? (c) Reading 0 V — what does it mean? (d) Reference drifts +0.1% — by how many LSBs is the code off at 20 mA?

**19-4**　(DAC, RS-485) (a) 8-bit R-2R DAC, V_ref = 5 V: what is 1 LSB? What are the outputs for code 128 and code 200 in V? (b) An RS-485 driver with 2 V differential output: at the far end only 0.3 V differential remains, with +3 V common-mode interference added; can the receiver decide reliably (threshold ±200 mV, common-mode range −7 to +12 V)?

---

## Answers to the previous lesson's review

1. R_G = 50 kΩ/(100 − 1) = **505 Ω** (nearest E96 value 499 Ω; actual G = 1 + 50000/499 = 101.2 ≈ 101). In the gain formula R_G is the only external resistor: the feedback resistors of the input-stage op-amps and the resistors of the output differential amplifier are all inside the chip (already matched), so adjusting only R_G changes the gain.
2. f_0 = 1/(2π × 16 kΩ × 1 µF) ≈ **9.95 Hz ≈ 10 Hz**; at f = 5f_0, |A| = 1/√(1 + 25) = **0.196**.
3. 1 MHz/100 = **10 kHz**.
