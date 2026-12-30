"""型の元（このフォルダの .py）から db/templates/*.json を作り直す。
Rebuild db/templates/*.json from the template sources in this folder.

  python3 db/templates_src/build_all.py && python3 tools/generate.py
"""
import runpy, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
for name in ['student', 'senior', 'family', 'video', 'urgent', 'aipc', 'gaming', 'biz', 'photo']:
    runpy.run_path(str(HERE / f'{name}.py'), run_name='__main__')
    print(f'templates/{name}.json')
runpy.run_path(str(HERE / 'shelf.py'), run_name='__main__')
