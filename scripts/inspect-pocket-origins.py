"""Extract factual acquisition research for review; never execute third-party HTML."""
from html.parser import HTMLParser
from pathlib import Path
import re,json
root=Path(__file__).resolve().parent.parent
class Blocks(HTMLParser):
    def __init__(self):super().__init__();self.tag=None;self.depth=0;self.text=[];self.blocks=[]
    def handle_starttag(self,tag,attrs):
        if self.tag:
            if tag not in ['img','br','hr','input','meta','link']:self.depth+=1
        elif tag in ['h2','h3','p']:self.tag=tag;self.depth=1;self.text=[]
    def handle_endtag(self,tag):
        if self.tag:
            self.depth-=1
            if self.depth==0:
                text=' '.join(''.join(self.text).split())
                if text:self.blocks.append((self.tag,text))
                self.tag=None
    def handle_data(self,text):
        if self.tag:self.text.append(text)
parser=Blocks();parser.feed((root/'.promo-research/pocket-guide.html').read_text(encoding='utf8'))
records=[];section='';current=None
for tag,text in parser.blocks:
    if tag=='h2':section=text;current=None
    if tag=='h3':
        match=re.search(r'Promo-A\s+(\d+)\s*/',text,re.I)
        current={'number':int(match[1]),'title':text,'section':section} if match else None
        if current:records.append(current)
    if tag=='p' and current and re.match(r'How to get',text,re.I):current['method']=text
(root/'.promo-research/pocket-acquisition-review.json').write_text(json.dumps(records,indent=2,ensure_ascii=False),encoding='utf8')
print(json.dumps(records,ensure_ascii=False,indent=2))
