import { AbstractPage } from "./AbstractPage.js";

export default class ProjectsPage extends AbstractPage {

    baseUrl = "/projects";

    constructor( page ) {
        super( page );
        this.dialogLoc = page.getByRole( "dialog" );
        this.nameInputLoc = this.dialogLoc.getByLabel( "User name" );
        this.submitBtnLoc = this.dialogLoc.getByRole( "button", { name: "Submit" } );
    }

    rowLoc( name ) {
        return this.page.getByRole( "row" ).filter( { hasText: name } );
    }
}
