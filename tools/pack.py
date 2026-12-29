import gzip, json, os, sys
body, anat, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
man = {}
for name, src in [('body', body), ('anatomy', anat)]:
    data = gzip.compress(open(src, 'rb').read(), 9)
    CH = 43000; n = (len(data) + CH - 1) // CH
    for i in range(n): open(f'{out}/{name}.{i}', 'wb').write(data[i * CH:(i + 1) * CH])
    man[name] = n
man['paths'] = 'anatomy_paths.json'
json.dump(man, open(f'{out}/manifest.json', 'w'))
print(man)
