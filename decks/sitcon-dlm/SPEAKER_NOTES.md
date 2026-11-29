# SITCON DLM 講者備註

主線目標 29 分鐘，另留一分鐘緩衝。S04、S09 與 S11 的影像是同一次 Stable Diffusion 1.5 / DDIM 推論的 VAE 解碼中間狀態；token、roofline 與信心分數則為概念示意，並非效能測量。

- S01–S03：從一般 AR 解碼的跨步相依性出發；AR 的 prefill、batching 與其他運算仍可平行化。
- S04–S11：對照位置上的自回歸分解與時間上的迭代去噪。Gaussian DDPM 是一種 diffusion 模型；生成不是從隨機噪聲找回特定原圖。
- S12–S16：Q 查詢 K，經權重聚合 V。causal mask 的列是 query、行是 key；每層 cache 保存 K/V，不保存 scores。
- S17–S21：低 batch decode 可能受記憶體流量限制。FlashAttention 最佳化 IO，PagedAttention 最佳化 KV 配置；兩者可共存，且都不消除一般單路徑 AR 的跨步相依。
- S22–S25：多位置處理可能提高權重重用與 arithmetic intensity；具體效果依工作負載而異。
- S26–S33：這裡選擇 masked discrete diffusion 作示例。模型同時預測位置，sampler 決定哪些位置確認；步數不等於端到端延遲。雙向相依使一般 append-only prefix cache 不再自動精確。
- S34–S41：原生 block-causal 模型在 block 間自回歸、block 內去噪；已完成前綴可精確快取，active block 可能需更新。不同 block size 的取捨需實測。
- S42–S46：比較 latency、throughput、memory 與 quality；尚無已確認的個人 benchmark。模型架構與系統需要共同設計。
- 附錄：目前保留 A01、A02、A05、A06，其他未完善頁面暫時隱藏。近似 cache reuse 不等同於原生 block-causal exact cache；confidence 分數是教學示意。

來源連結請見簡報 References 頁。TODO: verified benchmark；講者資料、正式計時與演講日期待確認。


## 逐頁講者備註（試講草稿）

以下時間為暫估，不是實測；畫面中的 token、roofline 與機率均為教學示例。

### S01 — Parallelizing the Unparallelizable: Systems for Diffusion LMs

- 要點：介紹主題：生成方式如何決定系統可利用的平行性。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：How does an LLM generate text?。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S02 — How does an LLM generate text?

- 要點：由一個提示開始，逐步展示回答 token，說明這是示意切詞。
- 步驟：0 提示；1–6 依序生成 The / cat / sat / on / the / mat。
- 銜接：Does it have to be sequential?。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S03 — Does it have to be sequential?

- 要點：提出問題：輸出一定要按位置序列產生嗎？
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：The path ahead。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### agenda — The path ahead

- 要點：依序介紹四個章節，指出最後會回到模型與系統共同設計。
- 步驟：0–3 依序揭露四個章節。
- 銜接：Two ways to generate。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S04 — Two ways to generate

- 要點：對照左側逐 token 文字與右側視覺 diffusion 的同一次真實採樣軌跡；步數不是速度比較。
- 步驟：0–5 先逐 token 完成 toy AR 文字；6–12 再依序顯示同一次採樣的 DDIM 步數 0、5、10、15、20、25、30。倒退時依相反順序還原。
- 銜接：Text is a sequence of tokens。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S05 — Text is a sequence of tokens

- 要點：從完整句子切成示意 token，再顯示位置索引；實際切詞依 tokenizer 而異。
- 步驟：0 完整句子；1 示意切詞；2 位置索引。
- 銜接：Predict the next token。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S06 — Predict the next token

- 要點：顯示 toy 分布並選擇一個 token；採樣不一定選最高機率。
- 步驟：0 prefix；1 toy 分布；2 選出 mat。
- 銜接：Autoregressive factorization。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S07 — Autoregressive factorization

- 要點：沿 token row 說明前綴條件化與每個位置的機率因子。
- 步驟：0 前綴；1 當前位置；2 逐位置重複因子。
- 銜接：The sequential dependency。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S08 — The sequential dependency

- 要點：逐步完成輸出位置，解釋生成位置間的依賴；prefill 和 batching 仍可平行。
- 步驟：0 未生成；1–6 依序完成各位置。
- 銜接：Diffusion: from noise to image。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S09 — Diffusion: from noise to image

- 要點：這是同一 SD1.5/DDIM 推論不同時間的 VAE latent 預覽，不是特定照片的重建。
- 步驟：0、5、10、15、20、25、30：同一次 DDIM 採樣的 latent VAE 預覽。
- 銜接：Learning to denoise。
- 引用：R2（對照 References）。
- 暫估：37 秒；須以試講修正。

### S10 — Learning to denoise

- 要點：以 DDPM epsilon-prediction 為例，區分 forward corruption 與網路預測噪聲。
- 步驟：0 forward corruption 的封閉式；1 輸入 x_t 和 t，網路預測 epsilon。
- 銜接：Position vs. denoising step。
- 引用：R2（對照 References）。
- 暫估：37 秒；須以試講修正。

### S11 — Position vs. denoising step

- 要點：對照 AR 的位置軸與視覺 diffusion 在整個 latent 上的時間軸。
- 步驟：0–3 推進 AR 的位置，同時以三張影格標示視覺 diffusion 的時間軸。
- 銜接：How does the system actually run?。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S12 — How does the system actually run?

- 要點：轉換到推論系統：模型計算如何在 GPU 上執行？
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：Attention: Q, K, V。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S13 — Attention: Q, K, V

- 要點：先辨識 Q/K/V 維度，轉置 K、計算 score、套 mask 和 softmax，再乘 V。
- 步驟：0 辨識 Q/K/V；1 K 轉置；2 row × column 得到 score；3 scale、mask、softmax；4 與 V 相乘得到 output。
- 銜接：Causal attention。
- 引用：R1（對照 References）。
- 暫估：37 秒；須以試講修正。

### S14 — Causal attention

- 要點：每一列 query 只能看見自己與先前 key；對角是輸入位置，不是偷看未來答案。
- 步驟：0–5 依序高亮 query row；該 row 只可見同位置與前面的 key。
- 銜接：Prefill vs. Decode。
- 引用：R1（對照 References）。
- 暫估：37 秒；須以試講修正。

### S15 — Prefill vs. Decode

- 要點：對照多列 prefill 與單列 decode；第一個 next-token logits 可由 prefill 最後位置產生。
- 步驟：0 多列 prefill；1 單列 decode query；2 K/V 追加一列。
- 銜接：KV Cache: stop recomputing the past。
- 引用：R1（對照 References）。
- 暫估：37 秒；須以試講修正。

### S16 — KV Cache: stop recomputing the past

- 要點：先產生前綴 Q/K/V、儲存 K/V，再以新 token 的 q/k/v 做追加與注意力計算。
- 步驟：0 prefix Q/K/V；1 儲存 K/V；2 新 token 投影 q/k/v；3 追加並計算 attention；4 輸出與可重用 cache。
- 銜接：Where does the time go?。
- 引用：R1（對照 References）。
- 暫估：37 秒；須以試講修正。

### S17 — Where does the time go?

- 要點：沿 HBM、片上 SRAM、運算單元解釋資料路徑；低 batch 可能受頻寬限制。
- 步驟：0 HBM 內容；1 tile 載入 SRAM；2 送至運算單元。
- 銜接：FlashAttention。
- 引用：R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S18 — FlashAttention

- 要點：對照 materialized scores 與分 tile、online softmax；FlashAttention 保持 exact attention。
- 步驟：0 對照 HBM 中的資料；1 讀取 tiles 到 SRAM；2 online softmax 與 output accumulator。
- 銜接：PagedAttention。
- 引用：R3（對照 References）。
- 暫估：37 秒；須以試講修正。

### S19 — PagedAttention

- 要點：依 block table 把 logical KV blocks 映射到非連續實體 pages；這是配置問題。
- 步驟：0 配置 block 0；1 配置 block 1；2 配置 block 2，追蹤 table 與非連續 physical pages。
- 銜接：The roofline。
- 引用：R4（對照 References）。
- 暫估：37 秒；須以試講修正。

### S20 — The roofline

- 要點：說明示意 roofline、ridge point 與 arithmetic intensity；圖不是測量結果。
- 步驟：0 兩個 ceiling 與 ridge；1 AR decode 示意點；2 顯示 roofline 公式。
- 銜接：Faster kernels. Same dependency.。
- 引用：R12, R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S21 — Faster kernels. Same dependency.

- 要點：KV cache、FlashAttention 和 PagedAttention 可以共存，但一般 AR 位置間依賴仍在。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：Can we combine them?。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S22 — Can we combine them?

- 要點：提出連接問題：如何把系統效率與 diffusion 的多位置計算結合？
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：More tokens per forward pass?。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S23 — More tokens per forward pass?

- 要點：由單列 X 增到多列，保持 W 的角色；權重重用的實際收益依硬體與工作負載。
- 步驟：0 單一 position 乘 W；1 多個 positions 共享 W；2 解釋可能增加 arithmetic intensity。
- 銜接：A chance to move right。
- 引用：R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S24 — A chance to move right

- 要點：沿同一 roofline 標出可能的工作負載位移；不是保證變成 compute-bound。
- 步驟：0 沿用原坐標和 AR 點；1 顯示可能往右的示意路徑。
- 銜接：But text is discrete.。
- 引用：R12, R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S25 — But text is discrete.

- 要點：將連續像素或 latent 與離散詞彙 token 作概念對照。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：From pixels to tokens。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S26 — From pixels to tokens

- 要點：對照連續值污染與 token 進入吸收式 MASK；masking 是離散 diffusion 的一種設計。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：Forward corruption。
- 引用：R5（對照 References）。
- 暫估：37 秒；須以試講修正。

### S27 — Forward corruption

- 要點：沿 toy schedule 遮蔽原句，保留時間方向；被遮住的文字不提供給模型。
- 步驟：0 clean；1–3 依固定 toy schedule 增加遮罩。
- 銜接：Train to recover masked tokens。
- 引用：R5, R6（對照 References）。
- 暫估：37 秒；須以試講修正。

### S28 — Train to recover masked tokens

- 要點：先保留 clean target，再建立 masked input，說明只從遮罩輸入預測目標。
- 步驟：0 clean target；1 masked input；2 網路預測與目標比較。
- 銜接：Reverse denoising。
- 引用：R6, R7（對照 References）。
- 暫估：37 秒；須以試講修正。

### S29 — Reverse denoising

- 要點：由全 MASK 開始，多位置預測後逐步確認；這是 toy 過程，不是實際文字推論。
- 步驟：0 全 MASK；1 顯示 tentative predictions；2–4 逐輪確認 subset。
- 銜接：AR vs. Masked diffusion。
- 引用：R6, R7（對照 References）。
- 暫估：37 秒；須以試講修正。

### S30 — AR vs. Masked diffusion

- 要點：同步對照 toy AR 與 masked diffusion；模型呼叫次數不是 wall-clock benchmark。
- 步驟：0 初態；1–3 兩條生成軌跡；4–6 diffusion 已完成，AR 繼續。
- 銜接：Why fewer steps may not be faster。
- 引用：R6（對照 References）。
- 暫估：37 秒；須以試講修正。

### S31 — Why fewer steps may not be faster

- 要點：以初始化、各步成本與 overhead 解釋為何較少步不必然更快。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：What happens to KV Cache?。
- 引用：R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S32 — What happens to KV Cache?

- 要點：由 causal 過渡到 bidirectional，說明位置更新可能讓後續層的 cache 過時。
- 步驟：0 causal prefix；1 bidirectional 位置可能改變；2 cache 可能過時。
- 銜接：Parallelism has a price。
- 引用：R6, R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S33 — Parallelism has a price

- 要點：依序提出重新計算、cache 重用與品質三個設計問題。
- 步驟：0 recomputation；1 cache reuse；2 quality。
- 銜接：What if the unit is a block?。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S34 — What if the unit is a block?

- 要點：將位置分組成 blocks，說明 block 間序列、block 內去噪的基本概念。
- 步驟：0 未分組序列；1 顯示 block 邊界；2 強調跨 block 與 block 內的差異。
- 銜接：Three generation paradigms。
- 引用：R8（對照 References）。
- 暫估：37 秒；須以試講修正。

### S35 — Three generation paradigms

- 要點：比較三種生成單位與顯示的狀態；尚未生成的位置維持隱藏。
- 步驟：0 三種初態；1–3 依序推進各自的示意狀態。
- 銜接：Blockwise factorization。
- 引用：R8（對照 References）。
- 暫估：37 秒；須以試講修正。

### S36 — Blockwise factorization

- 要點：將條件機率因子由位置提升至 block；block 內同時預測不代表條件獨立。
- 步驟：0 初始分組；1 條件於前綴；2 共同建模 active block。
- 銜接：Block-causal attention。
- 引用：R8（對照 References）。
- 暫估：37 秒；須以試講修正。

### S37 — Block-causal attention

- 要點：同一矩陣依序顯示 causal、bidirectional、block-causal，可見性用邊界標記。
- 步驟：0 causal；1 bidirectional；2 block-causal，辨識同一 block 及先前 block。
- 銜接：Decode inside the active block。
- 引用：R8（對照 References）。
- 暫估：37 秒；須以試講修正。

### S38 — Decode inside the active block

- 要點：前綴完成後啟用 MASK block，確認部分位置、完成 block，再移到下一 block。
- 步驟：0 完成前綴、啟用遮罩 block；1 確認部分位置；2 完成 block；3 啟用下一 block。
- 銜接：Bring KV Cache back。
- 引用：R8（對照 References）。
- 暫估：37 秒；須以試講修正。

### S39 — Bring KV Cache back

- 要點：區分完成前綴的精確 cache 與會隨去噪變動的 active K/V，完成後追加。
- 步驟：0 完成前綴 cache；1 更新 active K/V；2 同時讀取兩者進行 attention；3 追加完成 block 並進入下一 block。
- 銜接：Block size is a design choice。
- 引用：R8（對照 References）。
- 暫估：37 秒；須以試講修正。

### S40 — Block size is a design choice

- 要點：依序改變 block size 與邊界；不要推論某個大小一定最佳。
- 步驟：0 block size 1；1 size 2；2 size 3，對照 block 數及每次處理的位置數。
- 銜接：Model–system co-design。
- 引用：R8（對照 References）。
- 暫估：37 秒；須以試講修正。

### S41 — Model–system co-design

- 要點：依序連接生成分解、attention 依賴，以及 cache 與運算行為。
- 步驟：0 生成分解；1 attention 依賴；2 cache 與運算行為。
- 銜接：How should we measure performance?。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S42 — How should we measure performance?

- 要點：說明 latency、throughput、quality 的比較定義及應控制的條件，不宣稱自有 benchmark。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：Three ways, different trade-offs。
- 引用：R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S43 — Three ways, different trade-offs

- 要點：按生成單位、依賴、cache、取捨比較三類方法，不排名。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：Parallelism is not speed.。
- 引用：R8, R9（對照 References）。
- 暫估：37 秒；須以試講修正。

### S44 — Parallelism is not speed.

- 要點：帶走第一個結論：平行度不等於端到端速度。
- 步驟：0 結論；1 補充步數、每步成本與 overhead。
- 銜接：Design the model with the system.。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S45 — Design the model with the system.

- 要點：帶走第二個結論：一起設計生成模型與系統。
- 步驟：0 結論；1 顯示 generation → dependency → hardware。
- 銜接：Thank you.。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

### S46 — Thank you.

- 要點：結束主線並進入問答；需要時從總覽跳至附錄或文獻。
- 步驟：共 1 個畫面狀態；依畫面逐步解說，不提前揭示後續狀態。
- 銜接：Q&A。
- 引用：—（對照 References）。
- 暫估：37 秒；須以試講修正。

