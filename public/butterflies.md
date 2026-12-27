# 蝶笺的手绘蝶谱

这里收录了 156 种真实蝴蝶启发的原创插画，涵盖凤蝶、粉蝶、蛱蝶、灰蝶、蚬蝶和弄蝶六科。每幅图均由 `lepidoptera.mjs` 按种绘制。翼形、尾突、翅脉、眼斑、鳞粉和身体由程序生成，颜色与花纹逐种编排，未取用下列资料的插图或照片。

这些作品供艺术创作使用。为了便于装框，蝶的大小与姿态已经统一。部分图案取自翅腹面，部分结合了不同性别、季节型或地理型的特征。图录只列出一个代表性地区。中文名包括通用名、地区俗名和根据外形或外文俗名拟定的展示名。查阅时请以拉丁学名为索引。不同名录对属、种及亚种的划分可能不同。请勿依据这些插画鉴定野生生物或判断实际分布。

## 查阅与核对

- 亚洲 · [世界自然基金会香港分会的米埔蝴蝶名录](https://awsassets.wwfhk.panda.org/downloads/butterflies_specieslist_may2019_02.pdf)及[香港蝴蝶列表](https://zh.wikipedia.org/wiki/香港蝴蝶列表)，另可参阅[香港鱗翅目學會的香港蝴蝶名錄](https://www.hkls.org/?page_id=8)。
- 欧洲 · [Butterfly Conservation 英国蝴蝶红色名录](https://butterfly-conservation.org/sites/default/files/red-list.pdf)。
- 美洲 · Butterflies and Moths of North America 的[纽约州](https://www.butterfliesandmoths.org/checklists/pdf?items_per_page=All&species_type=All&tid=45203)及[哥斯达黎加](https://www.butterfliesandmoths.org/checklists/pdf?species_type=All&tid=45156)分区名录。
- 非洲 · [Mountainlands Nature Reserve 蝴蝶名录](https://www.mountainlands.co.za/wp-content/uploads/2024/10/Mountainlands-Butterfly-Checklist-Oct-2024.pdf)。
- 大洋洲 · [Australian Butterflies List](https://dl.id.au/1/s.php?c=4)。
- 补充分类记录 · GBIF 的 [Graphium antiphates](https://www.gbif.org/taxon/6L3R2)、[Graphium weiskei](https://www.gbif.org/taxon/6KRCZ) 及 [Papilio blumei](https://www.gbif.org/taxon/4CK6W)。其中绿凤蝶也可用旧组合名 Pathysa antiphates 检索。

## 在程序里使用

`butterflyCatalog` 的每个键都以 `b_` 起头。值依次是中文展示名、代表地区、科名、拉丁学名和颜色检索词。给每只蝶一张独立的正方形透明画布即可保留鳞粉和微小的不规则边缘。使用相同的键和尺寸会重现相同的花纹。

```js
import { butterflyCatalog, drawButterfly } from './lepidoptera.mjs'

const species = 'b_graphium_weiskei'
const canvas = document.createElement('canvas')
canvas.width = canvas.height = 960
drawButterfly(canvas.getContext('2d'), species, canvas.width)
canvas.setAttribute('aria-label', butterflyCatalog[species][0])
```
