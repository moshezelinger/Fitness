"""Read an owner-private Site snapshot. Input credentials via stdin only.
Fetch the Site through Sites.get_site first and verify owner-only access.
Never log the input or store the bearer token.
"""
import json,sys,urllib.request
if sys.stdin.isatty():
    import termios
    attributes=termios.tcgetattr(sys.stdin)
    attributes[3] &= ~termios.ECHO
    termios.tcsetattr(sys.stdin,termios.TCSANOW,attributes)
    print('Ready for access JSON (input hidden).',flush=True)
config=json.loads(sys.stdin.readline())
origin='https://moshe-training-demo-dec17.moshezelinger.chatgpt.site'
request=urllib.request.Request(origin+'/api/coach',headers={'OAI-Sites-Authorization':'Bearer '+config['token'],'Accept':'application/json'})
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None
opener=urllib.request.build_opener(NoRedirect())
try:
    with opener.open(request,timeout=30) as response:
        result=json.load(response)
    print(json.dumps(result,ensure_ascii=False))
except Exception as error:
    print(json.dumps({'status':'unavailable','error_type':type(error).__name__}))
    sys.exit(1)
