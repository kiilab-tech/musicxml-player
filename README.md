# 楽譜再生（MusicXML プレーヤー）

iPad の Safari で MusicXML を開いて、楽譜を見ながら音で確かめるためのページです。

https://kiilab-tech.github.io/musicxml-player/

- 「楽譜を開く」から .musicxml / .xml / .mxl を選ぶ
- 鳴っている音符にカーソルが付いて進む。小節をタップするとそこから再生
- 音色はバイオリンとピアノ、テンポ変更、小節範囲の繰り返し、メトロノーム、始める前の1小節カウント
- 重音・複数パートも鳴る（パートごとに消音できる）

楽譜ファイルはブラウザの中で読むだけで、どこにも送りません。

## 使っているもの

- 楽譜表示：[OpenSheetMusicDisplay](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay) 1.9.9（BSD-3-Clause、`vendor/OSMD-LICENSE.txt`）
- 音源：FluidR3 GM（MIT）を [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) から読み込み
