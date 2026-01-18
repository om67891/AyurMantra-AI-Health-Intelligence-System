/**
 * Safely flattens nested objects into MongoDB dot notation
 * Example:
 * { profile: { name: "John" } }
 * → { "profile.name": "John" }
 */
const flattenObject = (obj, parent = '', res = {}) => {
  for (let key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;

    const propName = parent ? `${parent}.${key}` : key;

    if (
      typeof obj[key] === 'object' &&
      obj[key] !== null &&
      !Array.isArray(obj[key])
    ) {
      flattenObject(obj[key], propName, res);
    } else if (obj[key] !== undefined && obj[key] !== null) {
      res[propName] = obj[key];
    }
  }
  return res;
};

module.exports = flattenObject;
