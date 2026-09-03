import openpyxl, re, json, unicodedata, collections

SRC = '/mnt/user-data/uploads/EV_Contacts_26August2026.xlsx'
OUT = '/home/claude/callbook/db/seed-data.json'

# ---------------------------------------------------------------------------
# Reference data (spec section 5 / 9)
# ---------------------------------------------------------------------------
BOOKS = [
    {"code": "1011", "name": "Brady Pierron",    "territory": "South Louisiana / ArkLaTex"},
    {"code": "1012", "name": "Collin Plummer",   "territory": "Houston"},
    {"code": "1017", "name": "Joe Garcia",       "territory": "West Texas"},
    {"code": "1024", "name": "Rudi Spurlock",    "territory": "Northwest / Plains / Rockies / Midwest"},
    {"code": "1025", "name": "Troy Slinkard",    "territory": "South Texas"},
    {"code": "1031", "name": "Derek Fontenot",   "territory": "Gulf Coast"},
    {"code": "1035", "name": "Mark Steffek",     "territory": "Houston"},
    {"code": "1037", "name": "Bud Navarrette",   "territory": "New Mexico South / West Texas"},
]
BOOK_BY_CODE = {b["code"]: b for b in BOOKS}
HISTORICAL_AUTHORS = {"1018": "Marisa Holt", "1041": "Wes Callahan"}

REGIONS = ["ArkLaTex","Central Texas","Golden Triangle","Gulf Coast","Houston","Marcellus/Utica",
           "Midwest","New Mexico South","Northwest","Oklahoma","Other","Plains","Rockies",
           "South Louisiana","South Texas","Southeast","West Texas"]

# Listed territory per rep (section 5 table), in table order. Earlier reps in
# this list claim a contested region first (e.g. Houston: Collin before Mark;
# West Texas: Joe before Bud) since the spec lists both but only one can own
# a region outright in this simplified auto-claim.
TERRITORY_FALLBACK_ORDER = [
    ("1011", ["South Louisiana", "ArkLaTex"]),
    ("1012", ["Houston"]),
    ("1017", ["West Texas"]),
    ("1024", ["Northwest", "Plains", "Rockies", "Midwest"]),
    ("1025", ["South Texas"]),
    ("1031", ["Gulf Coast"]),
    ("1035", ["Houston"]),
    ("1037", ["New Mexico South", "West Texas"]),
]
TERRITORY_FALLBACK = {}
for _code, _regions in TERRITORY_FALLBACK_ORDER:
    for _region in _regions:
        TERRITORY_FALLBACK.setdefault(_region, _code)

STATE_NAMES = {
    'ALABAMA':'AL','ALASKA':'AK','ARIZONA':'AZ','ARKANSAS':'AR','CALIFORNIA':'CA','COLORADO':'CO',
    'CONNECTICUT':'CT','DELAWARE':'DE','FLORIDA':'FL','GEORGIA':'GA','IDAHO':'ID','ILLINOIS':'IL',
    'INDIANA':'IN','IOWA':'IA','KANSAS':'KS','KENTUCKY':'KY','LOUISIANA':'LA','MAINE':'ME',
    'MARYLAND':'MD','MASSACHUSETTS':'MA','MICHIGAN':'MI','MINNESOTA':'MN','MISSISSIPPI':'MS',
    'MISSOURI':'MO','MONTANA':'MT','NEBRASKA':'NE','NEVADA':'NV','NEW HAMPSHIRE':'NH',
    'NEW JERSEY':'NJ','NEW MEXICO':'NM','NEW YORK':'NY','NORTH CAROLINA':'NC','NORTH DAKOTA':'ND',
    'OHIO':'OH','OKLAHOMA':'OK','OREGON':'OR','PENNSYLVANIA':'PA','RHODE ISLAND':'RI',
    'SOUTH CAROLINA':'SC','SOUTH DAKOTA':'SD','TENNESSEE':'TN','TEXAS':'TX','UTAH':'UT',
    'VERMONT':'VT','VIRGINIA':'VA','WASHINGTON':'WA','WEST VIRGINIA':'WV','WISCONSIN':'WI',
    'WYOMING':'WY'
}
VALID_STATES = set(list(STATE_NAMES.values()) + ['DC'])

CITY_REGION = {
    # Houston
    'houston':'Houston','stafford':'Houston','pasadena':'Houston','baytown':'Houston',
    'tomball':'Houston','la porte':'Houston','laporte':'Houston','sugar land':'Houston',
    'katy':'Houston','rosharon':'Houston','kemah':'Houston','sandy point':'Houston',
    'deer park':'Houston','conroe':'Houston','south houston':'Houston','rosenberg':'Houston',
    'waller':'Houston',
    # West Texas
    'odessa':'West Texas','midland':'West Texas','pecos':'West Texas','big spring':'West Texas',
    'andrews':'West Texas','big lake':'West Texas','seminole':'West Texas','lamesa':'West Texas',
    'san angelo':'West Texas','kermit':'West Texas','garden city':'West Texas','midkiff':'West Texas',
    'goldsmith':'West Texas','iraan':'West Texas','wickett':'West Texas','ozona':'West Texas',
    'coahoma':'West Texas','borger':'West Texas','lubbock':'West Texas','el paso':'West Texas',
    'perryton':'West Texas',
    # South Texas
    'corpus christi':'South Texas','corpus':'South Texas','christi':'South Texas','victoria':'South Texas',
    'gonzales':'South Texas','cotulla':'South Texas','alice':'South Texas','kenedy':'South Texas',
    'floresville':'South Texas','three rivers':'South Texas','cuero':'South Texas',
    'carrizo springs':'South Texas','karnes city':'South Texas','edinburg':'South Texas',
    'sinton':'South Texas','laredo':'South Texas','tilden':'South Texas',
    # ArkLaTex
    'shreveport':'ArkLaTex','longview':'ArkLaTex','tyler':'ArkLaTex','kilgore':'ArkLaTex',
    'carthage':'ArkLaTex','texarkana':'ArkLaTex','white oak':'ArkLaTex','minden':'ArkLaTex',
    'frierson':'ArkLaTex','arcadia':'ArkLaTex','bossier city':'ArkLaTex',
    # Central Texas
    'austin':'Central Texas','san antonio':'Central Texas','cleburne':'Central Texas',
    'bryan':'Central Texas','weatherford':'Central Texas','boerne':'Central Texas',
    'la grange':'Central Texas','lewisville':'Central Texas','dallas':'Central Texas',
    'grand prairie':'Central Texas','sherman':'Central Texas','giddings':'Central Texas',
    'gainesville':'Central Texas',
    # Golden Triangle
    'beaumont':'Golden Triangle','nederland':'Golden Triangle','winnie':'Golden Triangle',
    # South Louisiana
    'houma':'South Louisiana','broussard':'South Louisiana','lafayette':'South Louisiana',
    'baton rouge':'South Louisiana','lake charles':'South Louisiana','luling':'South Louisiana',
    'sulphur':'South Louisiana','scott':'South Louisiana','new orleans':'South Louisiana',
    'port allen':'South Louisiana','harvey':'South Louisiana','belle chasse':'South Louisiana',
    'geismar':'South Louisiana','metairie':'South Louisiana','new iberia':'South Louisiana',
    'youngsville':'South Louisiana','duson':'South Louisiana','rayne':'South Louisiana',
    'walker':'South Louisiana','ponchatoula':'South Louisiana','eunice':'South Louisiana',
    'monroe':'ArkLaTex',
    # Oklahoma
    'tulsa':'Oklahoma','oklahoma city':'Oklahoma','el reno':'Oklahoma','alva':'Oklahoma',
    'kingfisher':'Oklahoma','lindsay':'Oklahoma','chickasha':'Oklahoma','broken arrow':'Oklahoma',
    'woodward':'Oklahoma','sapulpa':'Oklahoma','cushing':'Oklahoma','enid':'Oklahoma',
    'nowata':'Oklahoma','moore':'Oklahoma','hominy':'Oklahoma','duncan':'Oklahoma',
    'healdton':'Oklahoma','mcalester':'Oklahoma','fairview':'Oklahoma','newcastle':'Oklahoma',
    'ponca city':'Oklahoma','elk city':'Oklahoma','hennessey':'Oklahoma','coalgate':'Oklahoma',
    # New Mexico South (all NM per spec — no "north" region exists)
    'carlsbad':'New Mexico South','hobbs':'New Mexico South','farmington':'New Mexico South',
    'artesia':'New Mexico South','jal':'New Mexico South','lovington':'New Mexico South',
    'bloomfield':'New Mexico South','flora vista':'New Mexico South','loco hills':'New Mexico South',
    'malaga':'New Mexico South',
    # Northwest
    'north salt lake':'Northwest','salt lake city':'Northwest','salt lake':'Northwest',
    'anchorage':'Northwest','boise':'Northwest','meridian':'Northwest','nampa':'Northwest',
    'soda springs':'Northwest','seattle':'Northwest','bothell':'Northwest','spokane':'Northwest',
    # Rockies
    'denver':'Rockies','aurora':'Rockies','englewood':'Rockies','fort collins':'Rockies',
    'brighton':'Rockies','loveland':'Rockies','lasalle':'Rockies','platteville':'Rockies',
    'littleton':'Rockies','milliken':'Rockies','evans':'Rockies','broomfield':'Rockies',
    'centennial':'Rockies','greeley':'Rockies','casper':'Rockies','cheyenne':'Rockies',
    # Marcellus/Utica
    'williamsport':'Marcellus/Utica','pittsburgh':'Marcellus/Utica','canonsburg':'Marcellus/Utica',
    'monessen':'Marcellus/Utica','waynesburg':'Marcellus/Utica','towanda':'Marcellus/Utica',
    'latrobe':'Marcellus/Utica','reading':'Marcellus/Utica','trainer':'Marcellus/Utica',
    'morrisville':'Marcellus/Utica','nazareth':'Marcellus/Utica','charleroi':'Marcellus/Utica',
    'struthers':'Marcellus/Utica',
}

STATE_REGION_FALLBACK = {
    'TX': None,  # resolved city by city; unmatched TX -> Other
    'LA': 'South Louisiana', 'OK': 'Oklahoma', 'NM': 'New Mexico South', 'ND': 'Plains',
    'PA': 'Marcellus/Utica', 'CO': 'Rockies', 'AL': 'Southeast', 'WY': 'Rockies',
    'MS': 'Southeast', 'CA': 'Other', 'OH': 'Marcellus/Utica', 'IL': 'Midwest', 'KS': 'Midwest',
    'MN': 'Midwest', 'FL': 'Southeast', 'UT': 'Northwest', 'GA': 'Southeast', 'MI': 'Midwest',
    'AR': 'ArkLaTex', 'AK': 'Northwest', 'MT': 'Plains', 'MO': 'Midwest', 'WI': 'Midwest',
    'ID': 'Northwest', 'WA': 'Northwest', 'SC': 'Southeast', 'NJ': 'Other', 'WV': 'Marcellus/Utica',
    'IA': 'Midwest', 'MA': 'Other', 'IN': 'Midwest', 'KY': 'Southeast', 'AZ': 'Other',
    'TN': 'Southeast', 'VA': 'Southeast', 'NE': 'Plains', 'OR': 'Northwest', 'NY': 'Marcellus/Utica',
    'ME': 'Other', 'NC': 'Southeast', 'DC': 'Other',
}


def clean(s):
    if s is None:
        return ''
    return unicodedata.normalize('NFKC', str(s)).strip()


def strip_trailing_junk(s):
    return re.sub(r'#\s*\d+\s*$', '', s).strip()


def find_state_token(text):
    words = re.split(r'[\s,]+', text)
    found = None
    for w in words:
        wu = w.strip('.,#()').upper()
        if wu in VALID_STATES:
            found = wu
    return found


def parse_company(raw):
    raw = clean(raw)
    if not raw:
        return None
    m = re.match(r'^(\d{5,6})\s+(.*)$', raw)
    if not m:
        return None
    acct, rest = m.groups()
    acct = acct.strip()
    rest = rest.strip()
    extra = ''
    pm = re.search(r'\(([^)]+)\)\s*$', rest)
    if pm:
        extra = pm.group(1).strip()
        rest = rest[:pm.start()].strip(' -')
    rest = strip_trailing_junk(rest)

    name, city, state = rest, '', ''

    if ' - ' in rest:
        name_part, loc_part = rest.rsplit(' - ', 1)
        name = name_part.strip(' -,')
        loc_part = strip_trailing_junk(loc_part.strip())
        st = find_state_token(loc_part)
        if st:
            if ',' in loc_part:
                city = loc_part.split(',')[0].strip()
            else:
                city = re.sub(r'\b' + st + r'\b\s*$', '', loc_part, flags=re.IGNORECASE).strip()
            state = st
        else:
            name = (name_part + ' - ' + loc_part).strip(' -,')
    else:
        st = find_state_token(rest)
        if st:
            if ',' in rest:
                parts = rest.split(',')
                state_idx = None
                for i, p in enumerate(parts):
                    if find_state_token(p) == st:
                        state_idx = i
                        break
                if state_idx is not None and state_idx > 0:
                    pre = ','.join(parts[:state_idx]).strip()
                    words = pre.split()
                    if len(words) >= 2:
                        city = words[-1]
                        name = ' '.join(words[:-1])
                    else:
                        name = pre
                    state = st
                else:
                    name = rest
            else:
                without_state = re.sub(r'\b' + st + r'\b\s*$', '', rest, flags=re.IGNORECASE).strip()
                words = without_state.split()
                if len(words) >= 2:
                    city = words[-1]
                    name = ' '.join(words[:-1])
                    state = st
                else:
                    name = rest
        else:
            name = rest

    name = clean(name).strip(' -,')
    city = clean(city).strip(' -,')
    if city.isupper():
        city = city.title()
    return dict(account_number=acct, name=name, city=city, state=state, extra=extra)


def region_for(city, state):
    if city:
        r = CITY_REGION.get(city.strip().lower())
        if r:
            return r
    if state:
        r = STATE_REGION_FALLBACK.get(state)
        if r:
            return r
    return 'Other'


def customer_title(name, city):
    if not city:
        return name
    if city.lower() in name.lower():
        return name
    return f"{name} {city}"


# ---------------------------------------------------------------------------
# 1) Parse Contacts tab -> customers + people
# ---------------------------------------------------------------------------
wb = openpyxl.load_workbook(SRC, data_only=True)
ws = wb['Contacts']
contact_rows = list(ws.iter_rows(min_row=2, values_only=True))

customers = {}
for r in contact_rows:
    _, company, _, _, _ = r
    if not company:
        continue
    parsed = parse_company(company)
    if not parsed:
        continue
    acct = parsed['account_number']
    if acct not in customers:
        region = region_for(parsed['city'], parsed['state'])
        customers[acct] = {
            'account_number': acct,
            'name': parsed['name'],
            'city': parsed['city'],
            'state': parsed['state'],
            'extra': parsed['extra'],
            'region': region,
            'assigned_rep_code': None,
            'assigned_rep_name': None,
            'cadence_days': 30,
            'source': 'contact',
        }

people = []
seen_person_keys = set()
orphan_people = []  # people whose company string didn't parse to an account
for r in contact_rows:
    name, company, title, phone, email = r
    name = clean(name)
    if not name:
        continue
    acct = None
    if company:
        parsed = parse_company(company)
        if parsed:
            acct = parsed['account_number']
    key = (acct, name.lower())
    if key in seen_person_keys:
        continue
    seen_person_keys.add(key)
    people.append({
        'account_number': acct,
        'name': name,
        'job_title': clean(title),
        'phone': clean(phone),
        'email': clean(email),
        'source': 'contact',
        'rep_codes': [],
        'region': None,
        'cadence_days': 30,
    })

# ---------------------------------------------------------------------------
# 2) Parse EVAllNotesResults tab -> activities (+ notes-only companies/people)
# ---------------------------------------------------------------------------
ws2 = wb['EVAllNotesResults']
note_rows = list(ws2.iter_rows(min_row=2, values_only=True))

KIND_MAP = {
    'an in-person meeting.': 'in_person',
    'in person': 'in_person',
    'a phone call.': 'phone',
    'phone call': 'phone',
    'an email.': 'email',
    'email': 'email',
}

activities = []
note_company_to_account = {}  # raw "Customer / Prospect" string -> account_number (best match)

# Build a lookup from parsed (name,city,state) back to account for fuzzy matching
def norm_name(s):
    return re.sub(r'[^a-z0-9]', '', clean(s).lower())

name_index = collections.defaultdict(list)
for acct, c in customers.items():
    name_index[norm_name(c['name'])].append(acct)

for r in note_rows:
    cust_str, kind_raw, region_hint, author_raw, contact_str, notes = r
    cust_str = clean(cust_str)
    if not cust_str:
        continue
    parsed = parse_company(cust_str)
    acct = None
    if parsed and parsed['account_number'] in customers:
        acct = parsed['account_number']
    elif parsed:
        # company not in Contacts tab at all -> create a notes-only customer
        acct = parsed['account_number']
        region = clean(region_hint) or region_for(parsed['city'], parsed['state'])
        if region not in REGIONS:
            region = region_for(parsed['city'], parsed['state'])
        customers[acct] = {
            'account_number': acct, 'name': parsed['name'], 'city': parsed['city'],
            'state': parsed['state'], 'extra': parsed['extra'], 'region': region,
            'assigned_rep_code': None, 'assigned_rep_name': None, 'cadence_days': 30,
            'source': 'notes',
        }
    if not acct:
        continue

    author_raw = clean(author_raw)
    am = re.match(r'^(\d{4})\s+(.*)$', author_raw)
    author_code = am.group(1) if am else None
    author_name = am.group(2) if am else (author_raw or 'Unknown')

    # notes assign this customer to the author's book (rule #2 in section 8)
    if author_code and author_code in BOOK_BY_CODE:
        customers[acct]['assigned_rep_code'] = author_code
        customers[acct]['assigned_rep_name'] = BOOK_BY_CODE[author_code]['name']
    # apply the note's region hint if it's a real region and the customer had no city/state match
    region_hint = clean(region_hint)
    if region_hint in REGIONS and customers[acct]['region'] == 'Other':
        customers[acct]['region'] = region_hint

    kind = KIND_MAP.get(clean(kind_raw).lower(), 'in_person' if not kind_raw else clean(kind_raw))

    people_met_names = [clean(x) for x in re.split(r'[,&]| and ', clean(contact_str)) if clean(x)]
    for pname in people_met_names:
        key = (acct, pname.lower())
        if key not in seen_person_keys:
            seen_person_keys.add(key)
            people.append({
                'account_number': acct, 'name': pname, 'job_title': '', 'phone': '', 'email': '',
                'source': 'ioi', 'rep_codes': [], 'region': None, 'cadence_days': 30,
            })

    activities.append({
        'account_number': acct,
        'author_code': author_code,
        'author_name': author_name,
        'kind': kind,
        'occurred_on': None,  # no date column present in the source workbook
        'people_met': people_met_names,
        'notes': clean(notes),
        'source': 'spreadsheet',
    })

# ---------------------------------------------------------------------------
# 3) Auto-claim remaining unassigned customers by region ownership (section 8.3)
# ---------------------------------------------------------------------------
assigned_region_counts = collections.defaultdict(lambda: collections.Counter())
book_total_counts = collections.Counter()
for c in customers.values():
    if c['assigned_rep_code']:
        assigned_region_counts[c['assigned_rep_code']][c['region']] += 1
        book_total_counts[c['assigned_rep_code']] += 1

region_totals = collections.Counter(c['region'] for c in customers.values())
region_assigned_totals = collections.Counter()
for code, regions in assigned_region_counts.items():
    for region, n in regions.items():
        region_assigned_totals[region] += n

region_owner = {}
for code, regions in assigned_region_counts.items():
    for region, n in regions.items():
        total_for_rep = book_total_counts[code]
        if total_for_rep and n / total_for_rep >= 0.55 and n >= 8:
            region_owner[region] = code
        elif region_assigned_totals[region] and n / region_assigned_totals[region] >= 0.80 and n >= 5:
            region_owner[region] = code

for c in customers.values():
    if c['assigned_rep_code']:
        continue
    code = region_owner.get(c['region']) or TERRITORY_FALLBACK.get(c['region'])
    if code:
        c['assigned_rep_code'] = code
        c['assigned_rep_name'] = BOOK_BY_CODE[code]['name']
    # else stays unassigned -> shows in "Other"/Unassigned admin filter

# ---------------------------------------------------------------------------
# 4) Finalize people: link to customer (drop people with unknown/no account)
# ---------------------------------------------------------------------------
final_people = [p for p in people if p['account_number'] and p['account_number'] in customers]
orphans = [p for p in people if not p['account_number']]

# ---------------------------------------------------------------------------
# Output
# ---------------------------------------------------------------------------
out = {
    'books': BOOKS,
    'regions': REGIONS,
    'customers': list(customers.values()),
    'people': final_people,
    'orphan_people': orphans,
    'activities': activities,
}

import os
os.makedirs('/home/claude/callbook/db', exist_ok=True)
with open(OUT, 'w') as f:
    json.dump(out, f, indent=2)

print('customers:', len(customers))
print('people (linked):', len(final_people))
print('orphan people (no company):', len(orphans))
print('activities:', len(activities))
print('unassigned customers:', sum(1 for c in customers.values() if not c['assigned_rep_code']))
print()
print('customers per book:')
book_counts = collections.Counter(c['assigned_rep_code'] for c in customers.values())
for b in BOOKS:
    print(f"  {b['code']} {b['name']}: {book_counts.get(b['code'],0)}")
print('region_owner map:', region_owner)
print()
print('region distribution:')
for region, n in collections.Counter(c['region'] for c in customers.values()).most_common():
    print(f'  {region}: {n}')
