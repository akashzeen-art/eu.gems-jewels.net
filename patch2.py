content = open('src/components/DivineCinema.jsx', encoding='utf-8').read()

# Find where Particles function ends
particles_end = content.find('\n\n/* Stats data for gateway */')
gateway_end_marker = '\n\n/* '  # next comment after WorldGateway closes

# Extract the WorldGateway block (from GATEWAY_STATS to just before next /* comment)
gw_start = content.find('/* Stats data for gateway */')
# Find the next /* comment after WorldGateway function closes
after_gw = content.find('\n\n/* ', gw_start + 10)
gw_block = content[gw_start:after_gw]  # includes trailing newlines

# Remove it from current position
content_without_gw = content[:gw_start] + content[after_gw:]

# Find Particles function end in the cleaned content
# Particles ends just before the next \n\n/*
particles_comment_end = content_without_gw.find('\n\n/* ')  # first /* after imports = World 02 or wherever
# Actually find "function Particles" and its closing }
p_start = content_without_gw.find('function Particles(')
# Find the closing } of Particles by counting braces
depth = 0
i = p_start
while i < len(content_without_gw):
    if content_without_gw[i] == '{':
        depth += 1
    elif content_without_gw[i] == '}':
        depth -= 1
        if depth == 0:
            p_end = i + 1
            break
    i += 1

# Insert gw_block after Particles closes
new_content = content_without_gw[:p_end] + '\n\n' + gw_block + content_without_gw[p_end:]

open('src/components/DivineCinema.jsx', 'w', encoding='utf-8').write(new_content)
print('Done. Particles ends at:', p_end, '| GW block length:', len(gw_block))
