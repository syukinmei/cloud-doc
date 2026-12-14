const remote = window.require("@electron/remote");
const path = window.require("path");

const savedLocation = path.join(remote.app.getPath("userData"), "documents"); // /Users/syukinmei/Library/Application Support/cloud-doc/documents

/**
 * 常量对象
 */
const CONSTANT = Object.freeze({
  /**
   * 文件存储地址。使用应用自己的数据目录，避免 macOS Documents 目录的隐私权限限制。
   */
  SAVED_LOCATION: savedLocation,
});

export default CONSTANT;
