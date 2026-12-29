"""在 Pyodide 裡執行使用者的程式碼。

prepare() 先把輸入解析好，run() 才開始計時，所以解析 JSON 不算進耗時。
"""
import json
import sys
import time
import traceback

FILE = "solution.py"
_args = []


def prepare(args_json, types_json):
    global _args
    _args = [_convert(value, kind) for value, kind in zip(json.loads(args_json), json.loads(types_json))]


def _convert(value, kind):
    # JSON 分不出 2 和 2.0
    if kind == "float":
        return float(value)
    if kind == "float[]":
        return [float(item) for item in value]
    return value


def run(code, name):
    global _args
    args, _args = _args, []
    try:
        scope = {"__name__": "solution"}
        exec(compile(code, FILE, "exec"), scope)
        target = scope.get(name)
        if not callable(target):
            return _failure("no-function", name)
        start = time.perf_counter()
        value = target(*args)
        ms = (time.perf_counter() - start) * 1000
        try:
            return json.dumps({"ok": True, "ms": ms, "value": value}, allow_nan=False)
        except (TypeError, ValueError):
            return _failure("bad-return", type(value).__name__)
    except BaseException as error:  # exit() 也要接住
        return _failure("exception", *_describe(error))
    finally:
        sys.stdout.flush()
        sys.stderr.flush()


def _failure(code, message, line=None):
    return json.dumps({"ok": False, "error": {"code": code, "message": message, "line": line}})


def _describe(error):
    """只留使用者自己的行號，不顯示判題程式的堆疊"""
    if isinstance(error, SyntaxError):
        return f"{type(error).__name__}: {error.msg}", error.lineno
    lines = [frame.lineno for frame in traceback.extract_tb(error.__traceback__) if frame.filename == FILE]
    text = str(error)
    message = f"{type(error).__name__}: {text}" if text else type(error).__name__
    return message, lines[-1] if lines else None
