const fs = window.require("fs").promises;
const path = window.require("path");

const fileHelper = {
    // 异步地读取文件的全部内容
    readFile: (dir) => fs.readFile(dir, { encoding: "utf-8" }),

    // 异步地将数据写入文件
    writeFile: async (dir, content) => {
        await fs.mkdir(path.dirname(dir), { recursive: true }); // 写入前自动创建目录
        return fs.writeFile(dir, content, { encoding: "utf-8" });
    },

    // 将 dir 文件中的 oldName 文件 异步重命名为 newName
    renameFile: (dir, oldName, newName) => {
        const oldPath = path.join(dir, oldName);
        const newPath = path.join(dir, newName);
        fs.rename(oldPath, newPath);
    },

    // 异步地删除文件
    deleteFile: (dir) => fs.unlink(dir),
};

export default fileHelper;
