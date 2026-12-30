"""db/camera/src の元から、共通 DB・場面のひな形・知識・クイズを作り直す。そのあと tools/generate.py を流す。
Rebuild the camera DB from its sources, then run tools/generate.py.

  python3 db/camera/src/build_all.py && python3 tools/generate.py
"""
import json
import runpy
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
import common_db  # noqa: E402
import intents  # noqa: E402


def put(p, v):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(v, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


C = HERE.parent / 'common'
put(C / 'intents.json', intents.build())
put(C / 'dictionary.json', common_db.dictionary())
put(C / 'approach.json', common_db.approach())
put(C / 'closing.json', common_db.closing())
for name in ['kids', 'travel', 'vlog', 'bird', 'oshi', 'work', 'stepup', 'active', 'gimbal']:
    runpy.run_path(str(HERE / f'{name}.py'), run_name='__main__')
if (HERE / 'knowledge.py').exists():
    import knowledge, quiz  # noqa: E402,E401
    K = HERE.parents[2] / 'assets/content/camera'
    put(K / 'knowledge.json', knowledge.build())
    put(K / 'quiz.json', quiz.build())
print('db/camera を作り直しました')
