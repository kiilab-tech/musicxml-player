# 楽譜再生（MusicXML プレーヤー）

iPad の Safari で MusicXML を開いて、楽譜を見ながら音で確かめるためのページです。

https://kiilab-tech.github.io/musicxml-player/

- 「楽譜を開く」から .musicxml / .xml / .mxl を選ぶ
- 鳴っている音符にカーソルが付いて進む。小節をタップするとそこから再生
- 音色はバイオリン・ピアノ・ドレミ（音階名をその音の高さで言う。シャープ・フラットも言う）・犬の鳴き声・猫の鳴き声、テンポ変更、小節範囲の繰り返し、メトロノーム、始める前の1小節カウント
- 重音・複数パートも鳴る（パートごとに消音できる）

楽譜ファイルはブラウザの中で読むだけで、どこにも送りません。

## 使っているもの

- 楽譜表示：[OpenSheetMusicDisplay](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay) 1.9.9（BSD-3-Clause、`vendor/OSMD-LICENSE.txt`）
- 音源：FluidR3 GM（MIT）を [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) から読み込み
- ドレミの声：HTS Voice "Mei"（Copyright (c) 2009-2013 Nagoya Institute of Technology、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)、`voice/LICENSE-mei.txt`）から作った音声を加工。作り方は `tools/make_voice.py`
- 犬の声：[George vuf 1996](https://commons.wikimedia.org/wiki/File:George_vuf_1996.ogg)（Broadbeer、パブリックドメイン）を加工。`voice/DOG-SOURCE.txt`
- 猫の声：[Meow of a pleading cat](https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga)（Heismark、パブリックドメイン）を加工。`voice/CAT-SOURCE.txt`
