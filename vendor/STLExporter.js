/**
 * STL Exporter for Three.js
 * Supports binary and ASCII STL export
 * Optimized for 3D printing workflows
 */
THREE.STLExporter = function () {};

THREE.STLExporter.prototype = {
  constructor: THREE.STLExporter,

  parse: function (scene, options) {
    options = options || {};
    const binary = options.binary !== undefined ? options.binary : true;

    // Collect all triangles
    const objects = [];
    let triangleCount = 0;

    scene.traverse(function (object) {
      if (!object.isMesh) return;
      if (!object.visible) return;

      const geometry = object.geometry;
      if (!geometry) return;

      // Ensure we have a non-indexed buffer geometry
      let geo = geometry;
      if (geo.index !== null) {
        geo = geo.toNonIndexed();
      }

      const posAttr = geo.getAttribute('position');
      if (!posAttr) return;

      const vertices = posAttr.array;
      const count = posAttr.count;

      // Get world matrix
      object.updateMatrixWorld(true);
      const matrix = object.matrixWorld;

      // Get normal matrix for proper normal transformation
      const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);

      // Check for normals
      const normalAttr = geo.getAttribute('normal');
      const hasNormals = normalAttr !== null;

      const tris = Math.floor(count / 3);
      triangleCount += tris;

      objects.push({
        vertices: vertices,
        normals: hasNormals ? normalAttr.array : null,
        matrix: matrix,
        normalMatrix: normalMatrix,
        triangleCount: tris
      });
    });

    if (binary) {
      return this._parseBinary(objects, triangleCount, options);
    } else {
      return this._parseASCII(objects, triangleCount, options);
    }
  },

  _parseBinary: function (objects, triangleCount, options) {
    const scale = options.scale || 1;
    const headerBytes = 80;
    const dataOffset = headerBytes + 4;
    const faceBytes = 50; // 12 (normal) + 36 (3 vertices) + 2 (attribute)
    const bufferLength = dataOffset + triangleCount * faceBytes;
    const buffer = new ArrayBuffer(bufferLength);
    const output = new DataView(buffer);

    // Header (80 bytes)
    const header = 'Binary STL - Studio Daire 3D Export';
    for (let i = 0; i < Math.min(header.length, 80); i++) {
      output.setUint8(i, header.charCodeAt(i));
    }

    // Triangle count
    output.setUint32(headerBytes, triangleCount, true);

    let offset = dataOffset;
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const v1 = new THREE.Vector3();
    const v2 = new THREE.Vector3();
    const v3 = new THREE.Vector3();
    const cb = new THREE.Vector3();
    const ab = new THREE.Vector3();

    for (let oi = 0; oi < objects.length; oi++) {
      const obj = objects[oi];
      const vertices = obj.vertices;
      const normals = obj.normals;
      const matrix = obj.matrix;

      for (let i = 0; i < obj.triangleCount; i++) {
        const idx = i * 9;

        // Transform vertices
        v1.set(vertices[idx], vertices[idx + 1], vertices[idx + 2]).applyMatrix4(matrix).multiplyScalar(scale);
        v2.set(vertices[idx + 3], vertices[idx + 4], vertices[idx + 5]).applyMatrix4(matrix).multiplyScalar(scale);
        v3.set(vertices[idx + 6], vertices[idx + 7], vertices[idx + 8]).applyMatrix4(matrix).multiplyScalar(scale);

        // Calculate normal
        if (normals) {
          n.set(normals[idx], normals[idx + 1], normals[idx + 2]).applyMatrix3(obj.normalMatrix).normalize();
        } else {
          cb.subVectors(v3, v2);
          ab.subVectors(v1, v2);
          cb.cross(ab).normalize();
          n.copy(cb);
        }

        // Write normal
        output.setFloat32(offset, n.x, true); offset += 4;
        output.setFloat32(offset, n.y, true); offset += 4;
        output.setFloat32(offset, n.z, true); offset += 4;

        // Write vertices
        output.setFloat32(offset, v1.x, true); offset += 4;
        output.setFloat32(offset, v1.y, true); offset += 4;
        output.setFloat32(offset, v1.z, true); offset += 4;

        output.setFloat32(offset, v2.x, true); offset += 4;
        output.setFloat32(offset, v2.y, true); offset += 4;
        output.setFloat32(offset, v2.z, true); offset += 4;

        output.setFloat32(offset, v3.x, true); offset += 4;
        output.setFloat32(offset, v3.y, true); offset += 4;
        output.setFloat32(offset, v3.z, true); offset += 4;

        // Attribute byte count
        output.setUint16(offset, 0, true); offset += 2;
      }
    }

    return buffer;
  },

  _parseASCII: function (objects, triangleCount, options) {
    const scale = options.scale || 1;
    let output = 'solid StudioDaire3D\n';
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const v1 = new THREE.Vector3();
    const v2 = new THREE.Vector3();
    const v3 = new THREE.Vector3();
    const cb = new THREE.Vector3();
    const ab = new THREE.Vector3();

    for (let oi = 0; oi < objects.length; oi++) {
      const obj = objects[oi];
      const vertices = obj.vertices;
      const normals = obj.normals;
      const matrix = obj.matrix;

      for (let i = 0; i < obj.triangleCount; i++) {
        const idx = i * 9;

        v1.set(vertices[idx], vertices[idx + 1], vertices[idx + 2]).applyMatrix4(matrix).multiplyScalar(scale);
        v2.set(vertices[idx + 3], vertices[idx + 4], vertices[idx + 5]).applyMatrix4(matrix).multiplyScalar(scale);
        v3.set(vertices[idx + 6], vertices[idx + 7], vertices[idx + 8]).applyMatrix4(matrix).multiplyScalar(scale);

        if (normals) {
          n.set(normals[idx], normals[idx + 1], normals[idx + 2]).applyMatrix3(obj.normalMatrix).normalize();
        } else {
          cb.subVectors(v3, v2);
          ab.subVectors(v1, v2);
          cb.cross(ab).normalize();
          n.copy(cb);
        }

        output += '  facet normal ' + n.x + ' ' + n.y + ' ' + n.z + '\n';
        output += '    outer loop\n';
        output += '      vertex ' + v1.x + ' ' + v1.y + ' ' + v1.z + '\n';
        output += '      vertex ' + v2.x + ' ' + v2.y + ' ' + v2.z + '\n';
        output += '      vertex ' + v3.x + ' ' + v3.y + ' ' + v3.z + '\n';
        output += '    endloop\n';
        output += '  endfacet\n';
      }
    }

    output += 'endsolid StudioDaire3D\n';
    return output;
  }
};

/**
 * OBJ Exporter for Three.js (bonus - for CNC/Laser)
 */
THREE.OBJExporter = function () {};

THREE.OBJExporter.prototype = {
  constructor: THREE.OBJExporter,

  parse: function (scene, options) {
    options = options || {};
    const scale = options.scale || 1;
    let output = '# OBJ Export - Studio Daire 3D\n';
    output += '# Scale: ' + scale + '\n\n';

    let vertexOffset = 0;
    let normalOffset = 0;
    let groupIndex = 0;

    scene.traverse(function (object) {
      if (!object.isMesh || !object.visible) return;

      const geometry = object.geometry;
      if (!geometry) return;

      let geo = geometry;
      if (geo.index !== null) {
        geo = geo.toNonIndexed();
      }

      const posAttr = geo.getAttribute('position');
      if (!posAttr) return;

      object.updateMatrixWorld(true);
      const matrix = object.matrixWorld;
      const normalMatrix = new THREE.Matrix3().getNormalMatrix(matrix);

      const vertices = posAttr.array;
      const normalAttr = geo.getAttribute('normal');
      const hasNormals = normalAttr !== null;
      const v = new THREE.Vector3();
      const n = new THREE.Vector3();

      output += 'g part_' + groupIndex + '\n';
      groupIndex++;

      // Vertices
      for (let i = 0; i < posAttr.count; i++) {
        v.set(vertices[i * 3], vertices[i * 3 + 1], vertices[i * 3 + 2]);
        v.applyMatrix4(matrix).multiplyScalar(scale);
        output += 'v ' + v.x.toFixed(6) + ' ' + v.y.toFixed(6) + ' ' + v.z.toFixed(6) + '\n';
      }

      // Normals
      if (hasNormals) {
        const normals = normalAttr.array;
        for (let i = 0; i < normalAttr.count; i++) {
          n.set(normals[i * 3], normals[i * 3 + 1], normals[i * 3 + 2]);
          n.applyMatrix3(normalMatrix).normalize();
          output += 'vn ' + n.x.toFixed(6) + ' ' + n.y.toFixed(6) + ' ' + n.z.toFixed(6) + '\n';
        }
      }

      // Faces
      for (let i = 0; i < posAttr.count; i += 3) {
        const a = vertexOffset + i + 1;
        const b = vertexOffset + i + 2;
        const c = vertexOffset + i + 3;
        if (hasNormals) {
          const na = normalOffset + i + 1;
          const nb = normalOffset + i + 2;
          const nc = normalOffset + i + 3;
          output += 'f ' + a + '//' + na + ' ' + b + '//' + nb + ' ' + c + '//' + nc + '\n';
        } else {
          output += 'f ' + a + ' ' + b + ' ' + c + '\n';
        }
      }

      vertexOffset += posAttr.count;
      if (hasNormals) normalOffset += normalAttr.count;
      output += '\n';
    });

    return output;
  }
};
