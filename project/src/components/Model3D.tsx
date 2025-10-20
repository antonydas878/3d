import { useGLTF } from '@react-three/drei';
import { useEffect } from 'react';

interface Model3DProps {
  url: string;
}

export function Model3D({ url }: Model3DProps) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    if (scene) {
      scene.traverse((child: any) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    }
  }, [scene]);

  return <primitive object={scene} />;
}
