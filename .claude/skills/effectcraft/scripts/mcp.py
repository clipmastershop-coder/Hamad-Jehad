import subprocess,json,base64,os
S=os.path.abspath(os.environ.get('EC_WORK','.'))
BIN=os.path.join(os.environ.get('EC_DIR',os.path.expanduser('~/effectcraft')),'target/release/effectcraft-cli')
for d in('in','out'):os.makedirs(os.path.join(S,d),exist_ok=True)
class M:
    def __init__(s):
        s.p=subprocess.Popen([BIN,'mcp','--headless','--empty','--automation-read-root',S+'/in','--automation-write-root',S+'/out'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);s.i=0
        s.info=s.rpc('initialize',{'protocolVersion':'2025-06-18','capabilities':{},'clientInfo':{'name':'test','version':'1'}})
    def rpc(s,m,p):
        s.i+=1;s.p.stdin.write(json.dumps({'jsonrpc':'2.0','id':s.i,'method':m,'params':p})+'\n');s.p.stdin.flush()
        while 1:
            l=s.p.stdout.readline()
            if not l:raise SystemExit('server died')
            r=json.loads(l)
            if r.get('id')==s.i:return r
    def t(s,n,**a):
        r=s.rpc('tools/call',{'name':n,'arguments':a})
        if 'error' in r:raise Exception(n,a,r['error'])
        r=r['result'];tx=''.join(c.get('text','') for c in r['content'])
        for c in r['content']:
            if c['type']=='image':s.img=base64.b64decode(c['data'])
        if r.get('isError'):raise Exception(n,str(a)[:300],tx[:900])
        try:return json.loads(tx)
        except:return tx
    def c(s,cmd,**p):return s.t('execute_command',command=cmd,params=p)
