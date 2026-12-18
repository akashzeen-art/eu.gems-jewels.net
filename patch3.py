import re

content = open('src/components/DivineCinema.jsx', encoding='utf-8').read()

# Fix broken imports at top
correct_imports = """import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './DivineCinema.css'

gsap.registerPlugin(ScrollTrigger)

"""

# Remove the broken import line at top
content = re.sub(r"^import \{ useEffect, useRef \}\s*\n", "", content)

# Now content starts with \n/* Stats data...
# We need to insert: correct_imports + Particles function + then the rest

# Extract GATEWAY_STATS + WorldGateway block
gw_match = re.search(r'/\* Stats data for gateway \*/.*?^}', content, re.DOTALL | re.MULTILINE)
if not gw_match:
    print('GW block not found'); exit()

gw_block = gw_match.group(0)
content_without_gw = content[:gw_match.start()] + content[gw_match.end():]

# content_without_gw now starts with \n\n/* Particle field... or similar
# Strip leading newlines
content_without_gw = content_without_gw.lstrip('\n')

# Find Particles function end
p_start = content_without_gw.find('function Particles(')
depth = 0
i = p_start
while i < len(content_without_gw):
    if content_without_gw[i] == '{': depth += 1
    elif content_without_gw[i] == '}':
        depth -= 1
        if depth == 0:
            p_end = i + 1
            break
    i += 1

particles_block = content_without_gw[:p_end]
rest = content_without_gw[p_end:]

final = correct_imports + particles_block + '\n\n' + gw_block + rest

open('src/components/DivineCinema.jsx', 'w', encoding='utf-8').write(final)
print('Done. File length:', len(final))
