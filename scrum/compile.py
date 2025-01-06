#!/usr/bin/env python3
import os
import typing

def yield_all_files_in(directory: str, filter: None|typing.Callable = None) -> typing.Generator[str, None, None]:
  for entry in os.listdir(directory):
    path = os.path.join(directory, entry)
    if os.path.isdir(path):
      for file in yield_all_files_in(path, filter):
        yield file
    elif os.path.isfile(path):
      if filter is None or filter(path):
        yield path

def find_all_files_in(directory: str, filter: None|typing.Callable = None) -> list[str]:
  return list(yield_all_files_in(directory, filter))

def ensure_command(cmd: str):
  print("CMD: ", cmd)
  assert(os.system(cmd) == 0)

def create_dir_if_doesnt_exist(dirpath: str):
  if not os.path.exists(dirpath):
    ensure_command('mkdir -p %s' % dirpath)

def is_d2_diagram(path: str) -> bool:
  return path.endswith('.d2')

def find_all_diagrams_in(directory: str) -> list[str]:
  return find_all_files_in(directory, is_d2_diagram)

def compile_diagram(file: str, options: dict[str, str]) -> str:
  assert 'outdir' in options
  output = os.path.join(options['outdir'], file.replace('.d2', '.png'))
  outdir = os.path.dirname(output)
  create_dir_if_doesnt_exist(outdir)
  ensure_command('d2 %s %s -l elk' % (file, output))
  return output

if __name__ == "__main__":
  diagrams = find_all_diagrams_in('./src')
  options = {'outdir': './dist'}
  for diagram in diagrams:
    compiled: str = compile_diagram(diagram, options)
    print("Compiled %s into %s" % (diagram, compiled))
