import { PlaneGeometry, Vector2, Vector4, ShaderMaterial, Mesh } from "three"

export default class ModifiedMesh extends Mesh {
    pos = new Vector2()
    size = new Vector2();
    capturedOffset = new Vector2();
    tick = 0;

    constructor({ segments = [1, 1], elem, padding, ...opts } = {}) {
        const geom = new PlaneGeometry(1, 1, ...segments).translate(0.5, 0.5, 0)
        geom.computeBoundingBox()

        super(geom, opts.material)
        Object.assign(this, {
            elem,
            padding: padding || new Vector4(),
            anchor: new Vector2(0.5, 0.5),
            matrixAutoUpdate: false,
            frustumCulled: false,
        })
        this.initMaterial(opts)
    }

    initMaterial({ vertexShader, fragmentShader, uniforms = {}, ...opts } = {}) {
        const defaultUniforms = {
            uPosition: { value: this.position },
            uQuaternion: { value: this.quaternion },
            uScale: { value: this.scale },
            uElemPos: { value: new Vector2() },
            uElemSize: { value: new Vector2() },
            uElemAnchor: { value: new Vector2() },
            uElemPadding: { value: this.padding }
        }
        this.material = new ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: { ...defaultUniforms, ...uniforms },
            transparent: true,
            extensions: { derivatives: true },
            ...opts
        })
    }

    syncDom(offsetX = 0, offsetY = 0) {
        if (this.elem) {
            const rect = this.elem.getBoundingClientRect()
            this.pos.set(rect.left, rect.top)
            this.size.set(Math.ceil(rect.width), Math.ceil(rect.height))
            this.material.uniforms.uElemSize.value.set(this.size.x, this.size.y)
            this.capturedOffset.set(offsetX, offsetY)
        }
    }

    testViewport(offsetX = 0, offsetY = 0) {
        const right = this.pos.x - this.capturedOffset.x + offsetX + this.size.x
        const bottom = this.pos.y - this.capturedOffset.y + offsetY + this.size.y
        return this.pos.y - this.capturedOffset.y + offsetY < properties.viewportHeight && bottom > 0 && this.pos.x - this.capturedOffset.x + offsetX < properties.viewportWidth && right > 0
    }

    update(offsetX = 0, offsetY = 0) {
        const uniforms = this.material.uniforms
        uniforms.uElemPos.value.set(this.pos.x - this.capturedOffset.x + offsetX, this.pos.y - this.capturedOffset.y + offsetY)
        uniforms.uElemAnchor.value.set(this.size.x * this.anchor.x, this.size.y * this.anchor.y)
        uniforms.uElemPadding.value.copy(this.padding)
        this.tick++
    }
}