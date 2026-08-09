import { describe, it, expect } from 'vitest';
import { AuroraParser } from '../src/AuroraParser';

describe('AuroraParser', () => {
  it('parses Button components', () => {
    const code = `Button.Create("OK")`;
    const components = AuroraParser.parseComponents(code);
    expect(components).toHaveLength(1);
    expect(components[0].type).toBe('Button');
    expect(components[0].arguments).toBe('"OK"');
  });

  it('parses multiple components', () => {
    const code = `
      Button.Create("Submit")
      Text.Create("Hello")
      Container.Create()
    `;
    const components = AuroraParser.parseComponents(code);
    expect(components).toHaveLength(3);
    expect(components[0].type).toBe('Button');
    expect(components[1].type).toBe('Text');
    expect(components[2].type).toBe('Container');
  });

  it('ignores non-aurora .Create calls', () => {
    const code = `Foo.Create("bar")`;
    const components = AuroraParser.parseComponents(code);
    expect(components).toHaveLength(0);
  });

  it('cleans string arguments correctly', () => {
    const components = AuroraParser.parseComponents('Button.Create("  OK  ")');
    const props = (AuroraParser as any).getProperties('Button', '"  OK  "');
    expect(props[0].value).toBe('OK');
  });

  it('returns correct properties for Button', () => {
    const props = (AuroraParser as any).getProperties('Button', '"Click Me"');
    expect(props).toEqual([
      { name: 'Label', value: 'Click Me', type: 'string' },
      { name: 'OnTap', value: 'null', type: 'action' }
    ]);
  });

  it('returns correct properties for Text', () => {
    const props = (AuroraParser as any).getProperties('Text', '"Hello World"');
    expect(props).toEqual([
      { name: 'Content', value: 'Hello World', type: 'string' }
    ]);
  });

  it('returns correct properties for Spacer', () => {
    const props = (AuroraParser as any).getProperties('Spacer', '20');
    expect(props).toEqual([
      { name: 'Size', value: '10', type: 'number' }
    ]);
  });

  it('detects line numbers correctly', () => {
    const code = `Line1\nButton.Create("OK")\nLine3`;
    const components = AuroraParser.parseComponents(code);
    expect(components[0].line).toBe(2);
  });

  it('updates properties correctly when property exists', () => {
    const code = 'Button.Create("Old")';
    const updated = (AuroraParser as any).updateProperty(code, 'Button', 0, 'Label', 'New');
    expect(updated).toBe('Button.Create("New")');
  });

  it('updates main property for Text', () => {
    const code = 'Text.Create("Old")';
    const updated = (AuroraParser as any).updateProperty(code, 'Text', 0, 'Content', 'New');
    expect(updated).toBe('Text.Create("New")');
  });

  it('adds component at correct line with double indentation', () => {
    const code = 'Line1\nLine2\nLine3';
    const updated = (AuroraParser as any).addComponent(code, 'Text', 2);
    expect(updated).toBe('Line1\nLine2\n        .Text.Create("new Text")\nLine3');
  });

  it('removes component correctly', () => {
    const code = 'Button.Create("A")\nButton.Create("B")';
    const updated = (AuroraParser as any).removeComponent(code, 'Button', 0);
    expect(updated).toBe('Button.Create("B")');
  });

  it('detects 4-space indentation by default', () => {
    const code = 'Line1';
    const indent = (AuroraParser as any).detectIndent(code);
    expect(indent).toBe('    ');
  });

  it('detects custom indentation', () => {
    const code = '\tLine1';
    const indent = (AuroraParser as any).detectIndent(code);
    expect(indent).toBe('\t');
  });

  it('reorders components correctly', () => {
    const code = 'Button.Create("First")\nText.Create("Second")';
    const updated = AuroraParser.reorderComponents(code, 0, 1);
    expect(updated).toBe('Text.Create("Second")\nButton.Create("First")');
  });
});