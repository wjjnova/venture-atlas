"""Extract one original 10-K per year from cached SEC Company Facts JSON files.
Input file names are tickers. Values in USD millions. No later comparative
periods or 10-K amendments are spliced into an earlier filing.
"""
from datetime import date
from collections import defaultdict
import pathlib,json,sys
snapshot='2026-03-31'
tags=dict(revenue=['RevenueFromContractWithCustomerExcludingAssessedTax','Revenues','SalesRevenueNet','RevenueFromContractWithCustomerIncludingAssessedTax'],
          gross=['GrossProfit'],operating=['OperatingIncomeLoss'],rd=['ResearchAndDevelopmentExpense'],
          obligations=['RevenueRemainingPerformanceObligation'],deferred=['ContractWithCustomerLiabilityCurrent','DeferredRevenueCurrent'])
def days(s,e):
    return (date.fromisoformat(e)-date.fromisoformat(s)).days
def extract(path):
    d=json.loads(path.read_text())
    records=defaultdict(lambda:defaultdict(dict))
    for key,choices in tags.items():
        for tag in choices:
            for row in d['facts']['us-gaap'].get(tag,{}).get('units',{}).get('USD',[]):
                if row['form']!='10-K' or row['filed']>snapshot or row['fp']!='FY':continue
                if key not in ('obligations','deferred') and not 350<=days(row['start'],row['end'])<=378:continue
                if not 1<=days(row['end'],row['filed'])<=150:continue
                values=records[row['end']][(row['filed'],row['accn'])]
                values.setdefault(key,(row['val']/1e6,tag))
    rows=[]
    for end,filings in sorted(records.items()):
        for (filed,acc),data in sorted(filings.items()):
            if data.get('revenue',(0,))[0]<=0:continue
            rows.append(dict(end=end,filed=filed,acc=acc,**{k:v[0] for k,v in data.items()},
                             tags={k:v[1] for k,v in data.items() if v[1]!=tags[k][0]}))
            break
    return dict(cik=d['cik'],name=d['entityName'],rows=rows)
if __name__=='__main__':
    tickers='PATH NOW CRM ADBE MSFT WDAY INTU ORCL ADSK PLTR SNOW DDOG CRWD ZS PANW HUBS TEAM OKTA DOCU GOOGL AMZN META NVDA AMD AAPL TSLA UBER F SHOP RKLB AVGO NFLX QCOM INTC CSCO IBM TXN MU AMAT LRCX KLAC CDNS SNPS PTC SSNC VEEV PAYC MANH AKAM FICO U GTLB DT BILL BOX TWLO ESTC ZM NET DBX TENB'.split()
    panel={t:extract(pathlib.Path(sys.argv[1])/(t+'.json')) for t in tickers}
    print(json.dumps(dict(snapshot=snapshot,tags=tags,companies=panel),ensure_ascii=False,indent=1))
