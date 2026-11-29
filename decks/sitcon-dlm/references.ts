export const references = [
  {short:'Vaswani et al., 2017',authors:'Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł., & Polosukhin, I.',year:'2017',title:'Attention is all you need',id:'1706.03762'},
  {short:'Ho et al., 2020',authors:'Ho, J., Jain, A., & Abbeel, P.',year:'2020',title:'Denoising diffusion probabilistic models',id:'2006.11239'},
  {short:'Dao et al., 2022',authors:'Dao, T., Fu, D. Y., Ermon, S., Rudra, A., & Ré, C.',year:'2022',title:'FlashAttention: Fast and memory-efficient exact attention with IO-awareness',id:'2205.14135'},
  {short:'Kwon et al., 2023',authors:'Kwon, W., Li, Z., Zhuang, S., Sheng, Y., Zheng, L., Yu, C. H., Gonzalez, J. E., Zhang, H., & Stoica, I.',year:'2023',title:'Efficient memory management for large language model serving with PagedAttention',id:'2309.06180'},
  {short:'Austin et al., 2021',authors:'Austin, J., Johnson, D. D., Ho, J., Tarlow, D., & van den Berg, R.',year:'2021',title:'Structured denoising diffusion models in discrete state-spaces',id:'2107.03006'},
  {short:'Sahoo et al., 2024',authors:'Sahoo, S. S., Arriola, M., Schiff, Y., Gokaslan, A., Marroquin, E., Chiu, J. T., Rush, A., & Kuleshov, V.',year:'2024',title:'Simple and effective masked diffusion language models',id:'2406.07524'},
  {short:'Nie et al., 2025',authors:'Nie, S., Zhu, F., You, Z., Zhang, X., Ou, J., Hu, J., Zhou, J., Lin, Y., Wen, J.-R., & Li, C.',year:'2025',title:'Large language diffusion models',id:'2502.09992'},
  {short:'Arriola et al., 2025',authors:'Arriola, M., Gokaslan, A., Chiu, J. T., Yang, Z., Qi, Z., Han, J., Sahoo, S. S., & Kuleshov, V.',year:'2025',title:'Block diffusion: Interpolating between autoregressive and diffusion language models',id:'2503.09573'},
  {short:'Kim et al., 2025',authors:'Kim, M., Hooper, C., Tomar, A., Xu, C., Farajtabar, M., Mahoney, M. W., Keutzer, K., & Gholami, A.',year:'2025',title:'Beyond next-token prediction: A performance characterization of diffusion versus autoregressive language models',id:'2510.04146'},
  {short:'Wu et al., 2026',authors:'Wu, C., Zhang, H., Xue, S., Liu, Z., Diao, S., Zhu, L., Luo, P., Han, S., & Xie, E.',year:'2026',title:'Fast-dLLM: Training-free acceleration of diffusion LLM by enabling KV cache and parallel decoding',id:'2505.22618'},
  {short:'Lipman et al., 2023',authors:'Lipman, Y., Chen, R. T. Q., Ben-Hamu, H., Nickel, M., & Le, M.',year:'2023',title:'Flow matching for generative modeling',id:'2210.02747'},
  {short:'Williams et al., 2009',authors:'Williams, S., Waterman, A., & Patterson, D. A.',year:'2009',title:'Roofline: An insightful visual performance model for multicore architectures',id:'10.1145/1498765.1498785'},
];

/** Publication venues verified against the official proceedings; other entries retain arXiv links. */
export const published:Record<string,{venue:string;url:string}>={
 '1706.03762':{venue:'Advances in Neural Information Processing Systems, 30',url:'https://proceedings.neurips.cc/paper_files/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html'},
 '2006.11239':{venue:'Advances in Neural Information Processing Systems, 33',url:'https://proceedings.neurips.cc/paper/2020/hash/4c5bcfec8584af0d967f1ab10179ca4b-Abstract.html'},
 '2205.14135':{venue:'Advances in Neural Information Processing Systems, 35',url:'https://proceedings.neurips.cc/paper_files/paper/2022/hash/67d57c32e20fd0a7a302cb81d36e40d5-Abstract-Conference.html'},
 '2107.03006':{venue:'Advances in Neural Information Processing Systems, 34',url:'https://proceedings.neurips.cc/paper_files/paper/2021/hash/958c530554f78bcd8e97125b70e6973d-Abstract.html'},
 '2406.07524':{venue:'Advances in Neural Information Processing Systems, 37',url:'https://proceedings.neurips.cc/paper_files/paper/2024/hash/eb0b13cc515724ab8015bc978fdde0ad-Abstract.html'},
 '2503.09573':{venue:'International Conference on Learning Representations',url:'https://openreview.net/pdf/4e4363bc2a1f91eed00109d9aee07bf2c209afb1.pdf'},
 '2210.02747':{venue:'International Conference on Learning Representations',url:'https://openreview.net/pdf?id=PqvMRDCJT9t'},
 '2309.06180':{venue:'Proceedings of the 29th Symposium on Operating Systems Principles, 611–626',url:'https://doi.org/10.1145/3600006.3613165'},
 '2502.09992':{venue:'Advances in Neural Information Processing Systems, 38',url:'https://proceedings.neurips.cc/paper_files/paper/2025/hash/48b383b24230e0e6e649d9c98dae4d8c-Abstract-Conference.html'},
 '2505.22618':{venue:'International Conference on Learning Representations',url:'https://openreview.net/pdf/1d090e3fa4001d8e55ecf12b0ea2f54b9eb055f3.pdf'},
 '10.1145/1498765.1498785':{venue:'Communications of the ACM, 52(4), 65–76',url:'https://doi.org/10.1145/1498765.1498785'},
};
