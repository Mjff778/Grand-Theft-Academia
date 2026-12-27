/**
 * For glows drawn additively (a lamp's halo in the haze, a pool of coloured light on the road): what such a material
 * gives the scene pass's targets (render/post.ts; lighting implementation, section 11). The scene pass also writes
 * normals and motion, which the ambient occlusion and the anti-aliasing read as the surface at each pixel. A glow is
 * not a surface: it gives its light to the colour and zero to the other two, and those targets blend as the material
 * does (SCENE_MRT), so adding zero keeps what is there. Without this the glow's own normal and motion go in over its
 * whole square, which shows as a dark frame round it.
 *
 * Set it as the material's `mrtNode`; `auditLighting` lists additive glows that lack it.
 */
import { MRTNode, Node, type NodeBuilder } from 'three/webgpu';
import { output, vec4 } from 'three/tsl';

/**
 * Outputs by the scene pass's names. Anywhere else the scene is drawn (the mirror image, a plain render to the
 * screen) the target has one colour texture and no such names, and the stock MRT node would leave the shader with no
 * output at all; there the colour alone goes to that texture.
 */
class LightOnlyNode extends MRTNode {
  override setup(builder: NodeBuilder): ReturnType<MRTNode['setup']> {
    const textures = builder.renderer.getRenderTarget()?.textures ?? [];
    if (textures.some((texture) => texture.name === 'output')) return super.setup(builder);
    // The builder's getOutputType is missing from the type declarations.
    const type = (builder as NodeBuilder & { getOutputType(index: number): string }).getOutputType(0);
    this.members = [this.outputNodes.output!.convert(type)];
    return Node.prototype.setup.call(this, builder);
  }
}

export const LIGHT_ONLY: MRTNode = new LightOnlyNode({ output, normal: vec4(0, 0, 0, 0), velocity: vec4(0, 0, 0, 0) });
