import json
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'templates'
DEFAULTS = dict(carryShort='持ち運び', memReasonShort='使い方に合う量', tierReasonShort='使い方', ssdReasonShort='データ',
  officeNeedShort='書類づくり', officeExtraShort='Office は要らない', officeNoneReason='Office を付けない分、価格を抑えられる',
  sizeReasonShort='見やすさ', placeShort='置き場所', deadlineShort='必要な日', appsShort='使うソフトや機器', batteryReasonShort='外での作業',
  aiShort='AI', touchReasonShort='手書きの学習',
  gpuReasonShort='4K 動画の編集', gpuGoodShort=' 4K 編集もなめらか', gpuPointShort='4K 動画のプレビューと書き出しがなめらか',
  discReasonShort='CD や DVD',
  proReasonShort='会社のネットワークへの参加', officeHomeIssue='Outlook が入っておらず')
def R(text, reveals=(), quality=None, feedback=None, speaker=None, when=None):
    d = dict(text=text, reveals=list(reveals))
    if quality: d['quality'] = quality
    if feedback: d['feedback'] = feedback
    if speaker: d['speaker'] = speaker
    if when: d['when'] = when
    return d
def C(id, name, cpu, tier, mem, ssd, price, label, size=14, weight=1.2, office='none', battery=10, **kw):
    d = dict(id=id, name=name, cpu=cpu, tier=tier, mem=mem, ssd=ssd, price=price, priceLabel=label, size=size, weight=weight, office=office, battery=battery)
    d.update(kw); return d
def save(t):
    v = dict(DEFAULTS); v.update(t.get('values', {})); t['values'] = v
    (OUT / f"{t['id']}.json").write_text(json.dumps(t, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
