import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createRoot, events, extend, unmountComponentAtNode, type EventManager, type ReconcilerRoot, type RootState } from "@react-three/fiber";
import { CircleGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from "three";

// The elements the symbols are written with. Fiber's own <Canvas> registers every class of three.js, so all of it would have to be downloaded.
extend({ CircleGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry });

/** Hands an error in the scene to the page's own error boundary: the two have separate React roots. */
class Catch extends Component<{ onError: (error: unknown) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface SymbolsCanvasProps {
  /** Already has its WebGL context: see HeroStage. */
  canvas: HTMLCanvasElement;
  /** The element whose pointer events the scene listens to. The canvas itself lets them through. */
  eventSource: RefObject<HTMLElement>;
  compute: EventManager<HTMLElement>["compute"];
  frameloop: "always" | "demand" | "never";
  children: ReactNode;
}

/** The canvas of the hero symbols: fiber's <Canvas>, cut down to what this one scene needs. */
export function SymbolsCanvas({ canvas, eventSource, compute, frameloop, children }: SymbolsCanvasProps) {
  const box = useRef<HTMLDivElement>(null);
  const root = useRef<ReconcilerRoot<HTMLCanvasElement>>();
  const [size, setSize] = useState({ width: 0, height: 0, top: 0, left: 0 });
  const [error, setError] = useState<{ was: unknown } | null>(null);
  if (error) throw error.was;

  // Where the canvas is on the screen is read when it is needed, so measuring it again on every scroll of the page is wasted work.
  useLayoutEffect(() => {
    const el = box.current!;
    canvas.style.display = "block";
    el.append(canvas);
    const measure = () => {
      const { width, height, top, left } = el.getBoundingClientRect();
      setSize((was) => (was.width === width && was.height === height ? was : { width, height, top, left }));
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(el);
    return () => {
      resized.disconnect();
      canvas.remove();
    };
  }, [canvas]);

  useLayoutEffect(() => {
    if (!size.width || !size.height) return;
    root.current ??= createRoot(canvas);
    root.current.configure({
      orthographic: true,
      flat: true,
      events,
      frameloop,
      size,
      camera: { zoom: 1, position: [0, 0, 1000], near: 1, far: 3000 },
      dpr: [1, 1.5],
      gl: { canvas, context: canvas.getContext("webgl2")! },
      onCreated: (state: RootState) => {
        // Reading a shader's errors makes the page wait until it is built.
        state.gl.debug.checkShaderErrors = import.meta.env.DEV;
        state.events.connect?.(eventSource.current!);
        state.setEvents({ compute });
      },
    });
    root.current.render(<Catch onError={(was) => setError({ was })}>{children}</Catch>);
  });

  useEffect(() => () => unmountComponentAtNode(canvas), [canvas]);

  return (
    <div className="absolute inset-0" style={{ width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" }}>
      <div ref={box} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
