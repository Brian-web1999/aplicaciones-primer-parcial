import { ObjectId } from "mongodb";
import { connectDB } from "../DB/mongoDB.js";
import { UserModel } from "./userModel.js";

export class ArtModel {
    static async getAll({ filtros }) {
        const db = await connectDB();
        let filtrosArmados = {};

        if (filtros.section) {
            filtrosArmados.section = filtros.section;
        }
        if (filtros.min && filtros.max) {
            filtrosArmados.price = { $gte: parseInt(filtros.min), $lte: parseInt(filtros.max) };
        } else if (filtros.min) {
            filtrosArmados.price = { $gte: parseInt(filtros.min) };
        } else if (filtros.max) {
            filtrosArmados.price = { $lte: parseInt(filtros.max) };
        }

        return db.collection("arts").find(filtrosArmados).toArray();
    }

    static async getByID({ id }) {
        const db = await connectDB();
        return db.collection("arts").findOne({ _id: new ObjectId(id) });
    }

    static async createArt(producto) {
        const db = await connectDB();
        const usuario = await UserModel.getByID({ id: producto.owner });

        const newArt = {
            name: producto.name,
            description: producto.description,
            link: producto.link,
            img: producto.img || "https://picsum.photos/400/225",
            section: producto.section,
            price: producto.price || 1,
            owner: {
                _id: usuario._id,
                username: usuario.username
            }
        };

        const art = await db.collection("arts").insertOne(newArt);
        newArt._id = art.insertedId;
        return newArt;
    }

    static async deleteArt({ id }) {
        const db = await connectDB();
        try {
            const art = await this.getByID({ id: id });

            if (art.owner && art.owner._id) {
                const ownerId = art.owner._id;

                await db.collection("arts").deleteOne({ _id: new ObjectId(id) });

                const user = await UserModel.getByID({ id: ownerId });
                if (user) {
                    const nuevoArray = user.arts
                        .filter(userArt => userArt._id.toString() !== id)
                        .map(userArt => userArt._id);

                    await UserModel.update({ id: ownerId, datos: { arts: nuevoArray } });
                }

                return id;
            } else {
                throw new Error("La propiedad 'owner' en el objeto de arte es undefined o no tiene un _id definido.");
            }
        } catch (error) {
            console.error(error);
            throw new Error("Ocurrió un error al intentar eliminar el documento");
        }
    }

    static async replaceArt({ id, producto }) {
        const db = await connectDB();
        const usuario = await UserModel.getByID({ id: producto.owner });
        const replaceArt = {
            name: producto.name,
            description: producto.description,
            link: producto.link ?? "no link",
            img: producto.img || "https://picsum.photos/400/225",
            section: producto.section,
            price: producto.price ?? 1,
            owner: {
                _id: usuario._id,
                username: usuario.username
            }
        };

        return db.collection("arts").replaceOne({ _id: new ObjectId(id) }, replaceArt);
    }

    static async updateArt({ id, producto, datosactuales }) {
        const db = await connectDB();
        try {
            let usuario = await UserModel.getByID({ id: producto.owner });
            usuario = usuario || null;

            const editArt = {
                name: producto.name ?? datosactuales.name,
                description: producto.description ?? datosactuales.description,
                link: producto.link ?? datosactuales.link,
                img: producto.img || datosactuales.img || "https://picsum.photos/400/225",
                section: producto.section ?? datosactuales.section,
                price: producto.price ?? datosactuales.price,
                owner: {
                    _id: usuario ? usuario._id : "6521da4418effe23503b0c90",
                    username: usuario ? usuario.username : "Bartoloni"
                }
            };

            return db.collection("arts").updateOne({ _id: new ObjectId(id) }, { $set: editArt });
        } catch (error) {
            return { message: "Ocurrió un error al intentar actualizar el documento" };
        }
    }
}
