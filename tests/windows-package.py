from pathlib import Path
import struct
p = Path('outputs/Algoritma-ve-Akis-Kur.exe')
data = p.read_bytes()
assert data[:2] == b'MZ'
offset = struct.unpack_from('<I', data, 60)[0]
assert data[offset:offset+4] == b'PE\0\0'
assert b'requireAdministrator' in data
assert len(data) > 150_000
print('PASS: Windows PE installer, administrator manifest, embedded app.')
